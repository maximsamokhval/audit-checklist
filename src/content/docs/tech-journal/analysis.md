---
title: "Анализ и связка с СУБД"
description: "Быстрый разбор файлов технологического журнала 1С на Windows и Linux, связка dbpid с MS SQL / PostgreSQL и анализ блокировок"
---

Практические приёмы разбора сырых файлов ТЖ (`*.log`) на сервере без развёртывания тяжёлых систем сбора.

## 1. Быстрый поиск по файлам ТЖ (CLI)

### Linux (`rg` / `grep`)

```bash
# Найти все TDEADLOCK и TTIMEOUT за текущий час
rg -n "TDEADLOCK|TTIMEOUT" /var/log/1c/techlog/

# Найти запросы по конкретному dbpid (связка с pg_stat_activity.pid)
rg -n "dbpid=18422" /var/log/1c/techlog/query1c/

# Топ-20 самых долгих событий CALL/DBPOSTGRS (первое число в строке: MM:SS.ffffff-DURATION)
rg -h ",(CALL|DBPOSTGRS)," /var/log/1c/techlog/ | awk -F'[-,]' '{print $2, $0}' | sort -nr | head -n 20
```

### Windows (PowerShell)

```powershell
# Поиск взаимоблокировок и таймаутов по каталогу ТЖ
Get-ChildItem "C:\TechJournal\TDEADLOCK","C:\TechJournal\TTIMEOUT" -Recurse -Filter *.log |
    Select-String -Pattern "TDEADLOCK|TTIMEOUT" -Context 0,3

# Поиск контекста 1С по SPID из SQL Server (dbpid)
Get-ChildItem "C:\TechJournal\Query" -Recurse -Filter *.log |
    Select-String -Pattern "dbpid=154"
```

## 2. Как связать процесс СУБД с кодом 1С (`dbpid`)

Когда в СУБД виден тяжёлый или блокирующий запрос:

1. Зафиксируйте идентификатор соединения на стороне СУБД:
   - **MS SQL Server**: `session_id` (`SPID`) из `sys.dm_exec_requests` или `sp_WhoIsActive`.
   - **PostgreSQL**: `pid` из `pg_stat_activity`.
2. В ТЖ 1С (в событиях `DBMSSQL` или `DBPOSTGRS`) это значение записывается в свойство **`dbpid=<число>`**.
3. По номеру `t:connectID` и `SessionID` из найденной строки `DBMSSQL`/`DBPOSTGRS` можно вытащить все соседние вызовы `CALL`/`SDBL` и точный стек модулей в свойстве `Context`.

## 3. Разбор управляемых блокировок (`TTIMEOUT` и `TDEADLOCK`)

- В событии **`TTIMEOUT`** смотрите свойство **`WaitConnections`** — оно содержит номер соединения, которое удерживало ресурс и не отпустило его за 20 секунд (таймаут ожидания блокировки). Затем ищите это же `t:connectID` в событиях `TLOCK` за предшествующие 20 секунд.
- В событии **`TDEADLOCK`** смотрите **`DeadlockConnectionIntersections`** — там явно перечислены обе конфликтующие транзакции и их пространства блокировок (`Locks`).
- Обращайте внимание на свойство **`Context`**: в нём записан стек вызовов встроенного языка (имя модуля и строка) либо интерфейсный контекст формы/кнопки.

## 4. Ложное исключение `SprScndInfo`

Если в логе `EXCP` регулярно встречается ошибка:

```text
src\DataSeparationService.cpp(3456):
9db1fa37-b455-4f3f-b8dd-7de0ea7d6da3: Файл не обнаружен 'v8srvr://ИМЯСЕРВЕРА/ИМЯБАЗЫ/Files/SprScndInfo'
```

Для информационных баз **без разделения (области данных не используются)** это штатное поведение платформы — смело исключайте этот GUID в `logcfg.xml` фильтром `<ne property="Exception" value="9db1fa37-b455-4f3f-b8dd-7de0ea7d6da3" />` (см. [шаблоны logcfg.xml](/audit-checklist/tech-journal/configs/)).
