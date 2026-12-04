# CoreAudit: 1С · СУБД — аудит, SRE та налаштування

![Stars](https://img.shields.io/github/stars/maximsamokhval/audit-checklist?style=for-the-badge)
![Forks](https://img.shields.io/github/forks/maximsamokhval/audit-checklist?style=for-the-badge)
[![Telegram](https://img.shields.io/badge/telegram-channel-blue.svg?style=for-the-badge)](https://t.me/+ZDmy_3OgSfswMDJi)
[![LinkedIn](https://img.shields.io/badge/linkedin-profile-0A66C2?style=for-the-badge&logo=linkedin)](https://www.linkedin.com/in/maximsamokhval/)
![Last Commit](https://img.shields.io/github/last-commit/maximsamokhval/audit-checklist?style=for-the-badge)

Сайт документації (українською мовою + English Executive Overview `/en/`): [maximsamokhval.github.io/audit-checklist](https://maximsamokhval.github.io/audit-checklist/)

Контакт для звʼязку: [Telegram (@i_samokhval)](https://t.me/i_samokhval) · [Telegram-канал](https://t.me/+ZDmy_3OgSfswMDJi) · [LinkedIn](https://www.linkedin.com/in/maximsamokhval/)

Репозиторій-агрегатор практичних чеклістів (з інтерактивним паспортом системи, захистом конфіденційності / авто-маскируванням IP і хостів при експорті та зведеним Markdown-звітом), перевірених SQL/CLI-скриптів, архітектурних стандартів (`ATAM`, `COBIT 5`, `Medallion`, `AMQP`, `CI/CD`) і SRE runbook-ів для аудиту й налаштування production-окруження `1С:Підприємство`, ОС (`Windows`/`Linux`) та СУБД (`MS SQL Server` / `PostgreSQL`).

- **English Executive Summary ([`/en/`](https://maximsamokhval.github.io/audit-checklist/en/))**: Enterprise Solution Architecture, MS SQL Server & PostgreSQL SRE, Cloud FinOps & Disk IOPS Forensics, COBIT 5 / ATAM / CI-CD / Medallion Architecture.

## Локальний запуск (Astro Starlight)

```bash
npm ci
npm run dev
```

Збірка production-версії та перевірка внутрішніх посилань і якорів:

```bash
npm run build
npm run check
npm run preview
```

## Розділи довідника

- **Чеклісти та розслідування**: 5-хвилинна паспортизація + 30-хвилинний експрес-аудит (APDEX, критичні помилки, єдиний експорт звіту), ввід у продакшен (Windows, Linux, 1С, MS SQL, PostgreSQL) та аварійні runbook-и (OOM, блокування, зависання `rphost`, аварії PG, переповнення `T-Log`/`TempDB`).
- **Операційна система**: Windows Server (живлення, 64 KB, мережа TCP/AFD, `ping`/`hrping`, ProcDump, PerfMon) і Linux (`sysctl`, `HugePages`, `MALLOC_ARENA_MAX`, `fio`, `systemd-coredump`, `vmstat`).
- **1С:Підприємство**: кластер `ragent`/`rmngr`/`rphost`, шпаргалка CLI `rac`, аудит запитів/коду/RLS та транзакцій, `swpuser.ini`, веб-публікації й аварійне відновлення.
- **Бази даних**: налаштування та діагностика MS SQL Server (5-фазний аудит RAM, PLE, `LOB_DATA` Buffer Pool, Query Store) і PostgreSQL (`max_locks_per_transaction`, `jit=off`, `autovacuum`, `pg_stat_statements`, `bloat`, `pg_blocking_pids`, XID wraparound).
- **Технологічний журнал**: шаблони `logcfg.xml` для MS SQL і PostgreSQL, дампи, аналіз `dbpid`, тривалість транзакцій за ЖР, довідник подій і властивостей.
- **SRE, HA/DR та моніторинг**: порогові метрики Windows/Linux/MS SQL/PostgreSQL/`rac`, модель SLI/SLO й Error Budget, архітектури HA (кластер 1С, Always On AG, Patroni + `PgBouncer`) та runbook-и PITR-відновлення.
- **Архітектура та знеособлені кейси**: оцінка архітектури (`ATAM`), `COBIT 5` governance, консолідація даних `Medallion` (`Bronze/Silver/Gold`), асинхронні інтеграції (`Python` / `AMQP` / `API`), `CI/CD` quality gates та типові бойові кейси продакшену (`Error 701`, Cloud IOPS throttling, каскади 1С/ЖР).
