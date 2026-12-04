---
title: "Метрики, SLO та інструменти"
description: "Порогові значення метрик Windows, Linux, кластера 1С (rac), MS SQL і PostgreSQL, SLI/SLO, Error Budget, контроль RPO бекапів і щоденний чекліст SRE"
---

import { Aside, Tabs, TabItem } from '@astrojs/starlight/components';

Єдиний довідник порогових метрик для побудови baseline та алертів по всіх шарах інфраструктури (ОС, 1С, СУБД, HA/Backup), а також базова рамка **SLI/SLO**.

## 1. Порогові значення лічильників та метрик

<Tabs>
<TabItem label="Windows (PerfMon)">

| Лічильник | Орієнтир / критичні пороги |
| --- | --- |
| `\Processor(_Total)\% Processor Time` | Норма до ~50%; тривожно **> 70–80%** тривало (> 10 хв) |
| `\Processor(_Total)\% Privileged Time` | Норма **5–10%**; **> 20%** вказує на проблеми драйверів, гіпервізора або I/O |
| `\Memory\Available MBytes` | Залишок ОС мінімум **6–8+ ГБ** (для виділеної СУБД з LPIM і зафіксованим `max server memory`); монотонне падіння = витік |
| `\Memory\Pages/sec` | Орієнтир **~0** (допустимо ≤ 20); аналізувати разом із `Available MBytes` та `Page Reads/sec` |
| `\Memory\% Committed Bytes In Use` | Має бути **< 90%**; при **> 95%** високий ризик `OutOfMemory` |
| `\System\Processor Queue Length` | Тривало не більше **2 × кількість vCPU** |
| `\System\Context Switches/sec` | Орієнтуйтесь на нормування **на 1 vCPU**: тривожно при стійкому **> 5000–10000 / (с × vCPU)** (абсолютний поріг без ділення на ядра невалідний!) |
| `\PhysicalDisk(*)\Avg. Disk sec/Read` та `Write` | Контролювати **окремо по томах (`*`), а не `_Total`!** Для даних `.mdf`/`.ndf`: **< 15–20 мс** (NVMe < 5 мс); для `.ldf`: **≤ 2–5 мс**; > 50 мс = деградація |
| `\LogicalDisk(*)\Free Megabytes` | Тримати **≥ 15–20%** вільного місця на кожному томі (окремо контроль диску ОС, БД, T-Log, `TempDB`, ТЖ/дампів) |
| `\Network Interface(*)\Bytes Total/sec` | Утилізація каналу **≤ 65%** від `Current Bandwidth` (`8 * Bytes Total/sec / Current Bandwidth * 100%`) |

*(Примітка: старий лічильник `Current Disk Queue Length` на SAN/NVMe малоінформативний — спирайтесь на latency `Avg. Disk sec/Read` і `Write` по конкретних томах.)*

</TabItem>
<TabItem label="Linux (ОС і диск)">

| Метрика / джерело | Орієнтир / тривожні пороги |
| --- | --- |
| CPU Load / `%us`, `%sy`, `%iowait` (`vmstat` / `mpstat`) | Тривало `%us ≤ 70%`, `%sy ≤ 35%`; `r` (runnable) **≤ 2 × vCPU**; високий `%iowait` (> 10–15%) свідчить про гальмування підсистеми зберігання |
| CPU / Memory / IO PSI (`/proc/pressure/*`) | `some avg10 > 5–10%` тривало (або будь-яке помітне `full`) — реальна черга процесів за ресурсом |
| `MemAvailable` (`/proc/meminfo`) | Достатній запас під page cache і `rphost`/`postgres`; виключити спрацювання OOM Killer (`dmesg -T \| grep -i oom`) |
| Swap activity `si` / `so` (`vmstat`, у **КБ/с**) | У нормі `si = 0`, `so = 0`; систематичні > 0 при падінні `MemAvailable` = дефіцит RAM |
| `HugePages_Free` vs `HugePages_Total` | При `huge_pages = on`/`try` перевірити, що виділені сторінки реально спожито PostgreSQL і не простоюють |
| `await` / `r_await` / `w_await` (`iostat -xz`) | Для OLTP-даних **< 10–15 мс** (NVMe < 2–5 мс); для `pg_wal` критично **≤ 2–5 мс** |
| Файлові дескриптори та вікно часу (`chrony`) | `ulimit -n` служб **≥ 65536**; розсинхронізація годинників (skew) між вузлами < **50–100 мс** |

</TabItem>
<TabItem label="MS SQL Server і 1С (PerfMon / rac)">

| Метрика | Орієнтир / призначення |
| --- | --- |
| `\SQLServer:Buffer Manager\Buffer cache hit ratio` | Для OLTP (1С) норма **≥ 99%**; падіння нижче **95%** вже сигналізує про вимивання кеша або дефіцит RAM |
| `\SQLServer:Buffer Manager\Page life expectancy` | Орієнтир **`BufferPool_GB / 4 × 300` сек** і головне — **відсутність різких провалів** разом зі зростанням `Page reads/sec` |
| `\SQLServer:Memory Manager\Memory Grants Pending` | У нормі завжди **0** (`> 0` означає чергу запитів на памʼять для sort/hash) |
| `\SQLServer:General Statistics\Processes blocked` | У нормі близько **0**; алертити при тривалому блокуванні |
| `\SQLServer:SQL Statistics\SQL Compilations/sec` | Орієнтир **≤ 10%** від `Batch Requests/sec`; `SQL Re-Compilations/sec` ≤ 10% від `Compilations/sec` |
| `\SQLServer:Access Methods\Page Splits/sec` | Бажано **< 20%** від `Batch Requests/sec` |
| `\SQLServer:Wait Statistics(*)\Log buffer waits` / `Log write waits` | Затримки запису журналу транзакцій — вказують на повільний том `.ldf` |
| `\SQLServer:Locks(_Total)\Lock Timeouts/sec` і `Number of Deadlocks/sec` | Дедлоки прагнуть до **0**; зростання таймаутів корелює зі скаргами користувачів (`TTIMEOUT`) |
| `\Process(rphost*)\Private Bytes` і `% Processor Time` | Baseline витоків памʼяті по кожному процесу 1С (з увімкненим `ProcessNameFormat = 2` у реєстрі) |
| **1С `rac`**: `available-perfomance` / `sessions` / `locks` | Оцінка продуктивності робочих процесів, виявлення завислих сеансів (`blocked-by-dbms` / тривалі виклики), черги `BackgroundJob` |

</TabItem>
<TabItem label="PostgreSQL і HA / Backup RPO">

| Метрика | Орієнтир / критичні пороги |
| --- | --- |
| Підключення (`numbackends / max_connections`) | Тривожно **> 80%** (або черга `cl_waiting > 0` у `PgBouncer`) |
| `idle in transaction` сеанси | **0** тривалих (> 1–5 хв) у транзакції — блокують `autovacuum` і тримають знімки/блокування |
| Вік транзакцій `age(datfrozenxid)` (XID wraparound) | Тривожно **> 500M**, критично **> 1.5B** (поріг зупинки кластера — 2B) |
| Накопичення мертвих кортежів (`n_dead_tup`) | Стійке зростання > 10–20% таблиці = відставання `autovacuum` або довга висяча транзакція |
| Checkpoint ratio (`num_requested` vs `num_timed`) | Позапланових контрольних точок має бути помітно менше, ніж планових (інакше піднімати `max_wal_size`) |
| **Replication Lag & Slots** (`pg_stat_replication` / AG) | Відставання репліки в межах RPO (секунди); **неактивні replication slots (`active = false`) — P0-алерт** (ризик переповнення `pg_wal`!) |
| **Вік резервних копій (Backup RPO)** | `FULL` ≤ 24 год (або згідно регламенту), `T-Log` / WAL-архів ≤ RPO (напр. 15–60 хв); алерт на **кожну помилку** Agent Job / `pg_probackup` / `pgBackRest` |

</TabItem>
</Tabs>

---

## 2. Рамка SLI / SLO, Error Budget та APDEX

Щоб розмежовувати штатні сервісні вікна й реальні інциденти:

1. **SLI / SLO по ключових операціях (1С)**:
   - Обирайте **5–15 ключових операцій** користувача і фіксуйте цільовий час `T`.
   - Індекс **APDEX = `(NS + NT / 2) / N`** на вибірці ≥ 100 замірів: мета **≥ 0.85** (`0.94–1.00` — відмінно). Додатково відстежуйте **p95/p99** затримку.
   - **Error Rate SLI**: частка перерваних системних помилок (`TTIMEOUT`, `TDEADLOCK`, помилки SQL/кластера) < **0.1–0.5%** (або за порогами блокувань: норма `< 10`/день, `10–50` — розбір, `51–200` — високий пріоритет, `> 200` — критична деградація).
2. **Доступність (Availability) та Error Budget**:
   - Відокремлюйте **Business Hours SLO** (наприклад, `08:00–20:00` пн–сб: мета **99.5%–99.9%**) від погоджених регламентних вікон (напр., нічні 2 год щодня + 8 год раз на квартал без HA-дублювання дають `91.3%` календарної доступності поза сервісним режимом).
   - **Політика Error Budget**: при вичерпанні місячного бюджету простою/помилок (> 80–100%) планові релізи конфігурації й ризиковані зміни призупиняються на користь стабілізації та усунення першопричин.
3. **RPO / RTO**:
   - Визначте цілі для кожного контуру (приклад Tier-1 прод: `RPO ≤ 15 хв` через часті `T-Log` / WAL-архів, `RTO ≤ 30–60 хв`) і щомісяця підтверджуйте їх реальним тестовим відновленням.

---

## 3. Щоденний 5-пунктовий чекліст чергового SRE / адміністратора

Швидкий щоденний контроль критичної системи займає 5–10 хвилин і дозволяє виявити деградацію до масових скарг:

1. **Навантаження обладнання (CPU, `MemAvailable`, latency окремих дисків `(*)`)**: перевірте тренд на серверах 1С, СУБД та термінальних серверах (TS). *(Правило аудиту: якщо система гальмує при завантаженні CPU і дисків на 5–10% — проблема майже напевно у серіалізації/блокуваннях або крадіжці ресурсів гіпервізором (`Ready Time` / `Co-Stop`); простий апгрейд «заліза» не допоможе!)*
2. **Частота помилок блокувань (`TTIMEOUT` / `TDEADLOCK`)**: `< 10`/день — фон, `10–50` — симптом у черзі, `51–200` — пріоритетний розбір, `> 200` — критичний інцидент.
3. **Динаміка APDEX і тривалості ключових операцій**: звіт БСП «Оценка производительности» або заміри транзакцій по ЖР.
4. **Кількість та `offset` аварійних дампів / core-файлів**: зведення за `(процес + версія_платформи + offset)` за добу й тиждень.
5. **Успішність резервних копій, вік `CHECKDB` та регламентів**: історія SQL Server Agent / `pg_probackup` / `systemd timers` + регламентні завдання 1С.

---

## 4. Базовий стек і інструменти

1. **Проактивний моніторинг (`Zabbix` / `Prometheus + Grafana`)**:
   - Агенти/експортери на ОС (`windows_exporter`, `node_exporter`), БД (`sql_exporter`, `postgres_exporter`) та кластері 1С (`ras` / `rac` / процеси `ragent`, `rmngr`, `rphost`).
   - **HTTP / Web-шар та Synthetic-перевірки**: контроль доступності веб-клієнта / OData / HTTP-сервісів, кодів `502`/`503`/`504` на IIS/Nginx/HAProxy, терміну дії TLS-сертифікатів і наскрізної кореляції `Request-ID`.
   - Алерти на деградацію latency по конкретних дисках, `Memory Grants Pending > 0`, зростання `idle in transaction`, неактивні слоти реплікації, помилки резервних копій та експорт метрики **`verified_rto_seconds`** після авто-відновлення.
   - Ідемпотентне керування конфігураціями інфраструктури (IaC): **Ansible** (Linux/PG/1С) і **PowerShell + `dbatools`** (Windows/MS SQL) замість ручних правок на хостах.
2. **Оперативна діагностика DBA / SRE**:
   - MS SQL: [`sp_WhoIsActive`](https://whoisactive.com/) + [First Responder Kit](https://github.com/BrentOzarULTD/SQL-Server-First-Responder-Kit) + `Query Store`.
   - PostgreSQL: `pg_stat_activity` + `pg_stat_statements` + `pg_blocking_pids()` + [`pgBadger`](https://github.com/darold/pgbadger).
3. **Добірки шаблонів**:
   - [GitHub — MonotoringTA](https://github.com/MonotoringTA) — репозиторії та шаблони моніторингу 1С і СУБД.
