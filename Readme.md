# Чек-лист аудита и настройки 1С / SQL

![Stars](https://img.shields.io/github/stars/maximsamokhval/audit-checklist?style=for-the-badge)
![Forks](https://img.shields.io/github/forks/maximsamokhval/audit-checklist?style=for-the-badge)
[![Telegram](https://img.shields.io/badge/telegram-channel-blue.svg?style=for-the-badge)](https://t.me/+ZDmy_3OgSfswMDJi)
![Last Commit](https://img.shields.io/github/last-commit/maximsamokhval/audit-checklist?style=for-the-badge)

Сайт документации: [maximsamokhval.github.io/audit-checklist](https://maximsamokhval.github.io/audit-checklist/)

Репозиторий-агрегатор практических чеклистов, SQL-скриптов и справочных материалов для аудита и настройки production-окружения 1С:Предприятия, ОС и СУБД (MS SQL Server / PostgreSQL).

## Локальный запуск (Astro Starlight)

```bash
npm ci
npm run dev
```

Сборка production-версии и проверка внутренних ссылок:

```bash
npm run build
npm run check
npm run preview
```

## Разделы справочника

- **Чек-листы и расследования**: сбор вводных и 30-минутный экспресс-аудит (включая APDEX и критичные ошибки), ввод в продакшен, аварийные runbook-и (OOM / блокировки).
- **Операционная система**: Windows Server (питание, 64 КБ, сеть, `ping -l 50000` / `hrping`, ProcDump, PerfMon) и Linux (`sysctl`, HugePages, `vmstat`).
- **1С:Предприятие**: кластер, службы, аудит запросов/кода/RLS и транзакций, безопасность (`swpuser.ini`, веб-публикации, восстановление).
- **Базы данных**: настройка и диагностика MS SQL Server (включая 5-фазный аудит памяти и Query Store) и PostgreSQL (`pg_stat_statements`, `autovacuum`, `pg_stat_checkpointer`).
- **Технологический журнал**: шаблоны `logcfg.xml` под MS SQL и PostgreSQL, разбор и связка с `dbpid`, справочник событий и свойств.
- **Мониторинг и метрики**: пороговые значения счётчиков, Zabbix, Prometheus/Grafana и `sp_WhoIsActive`.

