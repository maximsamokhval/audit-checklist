// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import { unified } from '@astrojs/markdown-remark';

// https://astro.build/config
export default defineConfig({
	site: 'https://maximsamokhval.github.io',
	base: '/audit-checklist',
	redirects: {
		'/1c-server': '/audit-checklist/platform-1c/cluster-and-services/',
		'/windows': '/audit-checklist/os/windows/',
		'/monitoring': '/audit-checklist/monitoring/metrics-and-tools/',
		'/notes': '/audit-checklist/checklists/express-audit/',
		'/sql/ms-sql': '/audit-checklist/databases/mssql-setup/',
		'/sql/ms-sql-troubleshooting': '/audit-checklist/databases/mssql-diagnostics/',
		'/sql/postgresql': '/audit-checklist/databases/postgresql-setup/',
		'/sql/lifehacks': '/audit-checklist/platform-1c/security-and-ops/',
		'/tech-journal': '/audit-checklist/tech-journal/configs/',
		'/tech-journal/analyse': '/audit-checklist/tech-journal/analysis/',
	},
	markdown: {
		processor: unified(),
	},
	integrations: [
		starlight({
			title: 'Аудит 1С и СУБД',
			description:
				'Полевой справочник, интерактивные чеклисты и runbook-и для аудита и настройки production-окружения 1С:Предприятия, MS SQL Server, PostgreSQL, Windows и Linux',
			defaultLocale: 'root',
			locales: {
				root: {
					label: 'Русский',
					lang: 'ru',
				},
			},
			customCss: ['./src/styles/custom.css'],
			social: [
				{ icon: 'github', label: 'GitHub', href: 'https://github.com/maximsamokhval/audit-checklist' },
				{ icon: 'telegram', label: 'Telegram', href: 'https://t.me/maksym_samokhval' },
			],
			editLink: {
				baseUrl: 'https://github.com/maximsamokhval/audit-checklist/edit/main/',
			},
			lastUpdated: true,
			sidebar: [
				{ label: 'Начало', slug: 'index' },
				{
					label: 'Чек-листы и расследования',
					items: [
						{ label: 'Экспресс-аудит сервера', slug: 'checklists/express-audit' },
						{ label: 'Ввод сервера в продакшен', slug: 'checklists/production-readiness' },
						{ label: 'Аварийный triage (Runbooks)', slug: 'checklists/incident-triage' },
					],
				},
				{
					label: 'Операционная система',
					items: [
						{ label: 'Windows Server', slug: 'os/windows' },
						{ label: 'Linux (1С и PostgreSQL)', slug: 'os/linux' },
					],
				},
				{
					label: '1С:Предприятие',
					items: [
						{ label: 'Кластер и службы', slug: 'platform-1c/cluster-and-services' },
						{ label: 'Код, запросы и RLS', slug: 'platform-1c/code-and-query-audit' },
						{ label: 'Безопасность и эксплуатация', slug: 'platform-1c/security-and-ops' },
					],
				},
				{
					label: 'Базы данных',
					items: [
						{ label: 'MS SQL: Настройка', slug: 'databases/mssql-setup' },
						{ label: 'MS SQL: Диагностика и память', slug: 'databases/mssql-diagnostics' },
						{ label: 'PostgreSQL: Настройка', slug: 'databases/postgresql-setup' },
						{ label: 'PostgreSQL: Диагностика', slug: 'databases/postgresql-diagnostics' },
					],
				},
				{
					label: 'Технологический журнал',
					items: [
						{ label: 'Шаблоны logcfg.xml', slug: 'tech-journal/configs' },
						{ label: 'Анализ и связка с СУБД', slug: 'tech-journal/analysis' },
						{ label: 'Справочник событий и свойств', slug: 'tech-journal/reference' },
					],
				},
				{ label: 'Мониторинг и метрики', slug: 'monitoring/metrics-and-tools' },
				{ label: 'Про сайт', slug: 'about' },
			],
		}),
	],
});
