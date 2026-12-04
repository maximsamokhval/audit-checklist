---
title: "Метрики и инструменты"
description: "Пороговые значения счётчиков ОС, 1С, MS SQL и PostgreSQL, стеки мониторинга (Zabbix, Prometheus/Grafana) и оперативные инструменты DBA"
---

Единый справочник пороговых метрик для построения baseline и алертов, а также набор проверенных инструментов мониторинга.

## 1. Пороговые значения счётчиков (Windows, 1С, MS SQL)

### Процессор, память, диски и сеть (ОС)

| Счётчик | Ориентир / предельные значения |
| --- | --- |
| `\Processor(_Total)\% Processor Time` | Норма до ~50%; тревожно **> 70–80%** длительно (> 10 мин) |
| `\Processor(_Total)\% User Time` | В идеале близко к `% Processor Time` (основная работа в пользовательском режиме) |
| `\Processor(_Total)\% Privileged Time` | Норма **5–10%**; **> 20%** указывает на проблемы драйверов, гипервизора или I/O |
| `\Memory\Available MBytes` | Желательно **≥ 25%** от общей RAM (для БД с `max server memory` и LPIM ориентируйтесь на запас ОС 6–8+ ГБ); монотонное падение = утечка |
| `\Memory\Pages/sec` | Желательно **~0**; для 1С ориентир **≤ 20** (анализируйте совместно с `Available MBytes` и `Page Reads/sec`) |
| `\Memory\% Committed Bytes In Use` | Должен быть **< 90%**; при **> 95%** высокий риск `OutOfMemory` |
| `\Paging File(*)\Usage` (`% Usage`) | Норма при штатных прочих метриках до 50–75% (проверять при высоком `Pages/sec`) |
| `\System\Context Switches/sec` | Высокое значение — **> 5000/с**, критично — **> 15000/с** (на одно ядро/зависит от числа vCPU) |
| `\System\Processor Queue Length` | Длительно не более **2 × число ядер CPU** |
| `\PhysicalDisk(_Total)\Avg. Disk sec/Read` | Для `.mdf`/`.ndf` (OLTP): **< 20 мс** (идеально < 5–10 мс на NVMe); для `.ldf`: **≤ 5 мс**; > 50 мс — серьёзный bottleneck |
| `\PhysicalDisk(_Total)\Avg. Disk sec/Write` | Аналогично `Avg. Disk sec/Read` (особенно критична задержка записи на `.ldf` / WAL) |
| `\Network Interface(*)\Bytes Total/sec` | Утилизация сети **≤ 65%** от `Current Bandwidth` (`8 * Bytes Total/sec / Current Bandwidth * 100%`) |

*(Примечание: старый счётчик `Current Disk Queue Length` на современных SAN/NVMe и виртуализации малоинформативен — опирайтесь в первую очередь на latency `Avg. Disk sec/Read` и `Write`.)*

### Счётчики MS SQL Server и процессов 1С

| Счётчик | Ориентир / назначение |
| --- | --- |
| `\SQLServer:General Statistics\User Connections` | Базовая линия числа подключений |
| `\SQLServer:General Statistics\Processes blocked` | В идеале близок к **0** |
| `\SQLServer:Buffer Manager\Buffer cache hit ratio` | Для OLTP (1С) идеал **≥ 99%**, допустимо > 90% |
| `\SQLServer:Buffer Manager\Page life expectancy` | Старое «> 300 с» устарело; ориентируйтесь на **`RAM_GB / 4 × 300`** и главное — **на отсутствие резких провалов** вместе с ростом `Page reads/sec` |
| `\SQLServer:Memory Manager\Memory Grants Pending` | В норме всегда **0** (значения > 0 означают очередь запросов на память под sort/hash) |
| `\SQLServer:SQL Statistics\Batch Requests/sec` | Базовая линия интенсивности транзакций |
| `\SQLServer:SQL Statistics\SQL Compilations/sec` | В идеале **≤ 10%** от `Batch Requests/sec` |
| `\SQLServer:SQL Statistics\SQL Re-Compilations/sec` | В идеале **≤ 10%** от `SQL Compilations/sec` |
| `\SQLServer:Access Methods\Page Splits/sec` | Желательно **< 20%** от `Batch Requests/sec` |
| `\SQLServer:Access Methods\Forwarded Records/sec` | Не должен устойчиво расти (индикатор фрагментации heap-таблиц) |
| `\Process(rphost*)\Private Bytes` и `% Processor Time` | Baseline утечек памяти и нагрузки по каждому процессу 1С (с включённым `ProcessNameFormat = 2`) |

---

## 2. Базовый стек и инструменты мониторинга

1. **Проактивный мониторинг (Zabbix / Prometheus + Grafana)**:
   - Включён агент на хостах ОС (Windows / Linux), шаблон **MS SQL** / **PostgreSQL** и мониторинг процессов `ragent`, `rmngr`, `rphost`, `ras`.
   - Настроены алерты на деградацию дисковой задержки, рост очередей `Memory Grants Pending`, падение служб и ошибки резервного копирования.
   - Настроен аудит/оповещение об **изменениях и сбоях заданий SQL Server Agent** (или systemd timers / cron).
2. **Оперативная диагностика DBA**:
   - [`sp_WhoIsActive`](http://whoisactive.com/) — быстрый снимок текущих сеансов, цепочек блокировок (`@find_block_leaders = 1`), планов и расхода `tempdb` в MS SQL.
   - `pg_stat_activity` + `pg_stat_statements` — аналогичный срез для PostgreSQL.
3. **Сборники готовых решений для мониторинга**:
   - [GitHub — MonotoringTA](https://github.com/MonotoringTA) — подборка репозиториев и шаблонов мониторинга систем.
   - [Инфостарт — Сбор и интерпретация счётчиков PerfMon для 1С](https://infostart.ru/1c/articles/1437774/).

---

## 3. Ежедневный 5-пунктовый чеклист дежурного аудита

Быстрый ежедневный контроль критичной системы занимает 5–10 минут и позволяет заметить деградацию до массовых жалоб:

1. **Загрузка оборудования (CPU, доступная RAM, latency дисков)**: контролируйте тренд на серверах 1С, СУБД и терминальных серверах. *(Правило аудита: если система резко замедлилась, но CPU и диски загружены всего на 5–10%, проблема почти наверняка в блокировках/сериализации — апгрейд «железа» не поможет! При виртуализации сверяйте метрики со стороны гипервизора: счётчики VMware показывают ресурсы ВМ, тогда как часть метрик Hyper-V и хостовые профили отражают загрузку физического сервера и конкуренцию соседей.)*
2. **Количество ошибок блокировок в ТЖ (`TTIMEOUT` / `TDEADLOCK`)**: норма < 10 в день; > 10 — пора разбираться; > 50 — критичный приоритет.
3. **Динамика APDEX и длительности ключевых операций**: срез БСП «Оценка производительности» или замер транзакций по ЖР (`>= 0.85` — допустимая рабочая зона).
4. **Количество и точки падения аварийных дампов**: сводка по `(процесс + версия_платформы + offset)` за сутки/неделю.
5. **Успешность регламентных заданий и бэкапов**: проверка истории SQL Server Agent (`View History`) / cron и регламентов 1С (расчёт итогов, обновление статистики).
