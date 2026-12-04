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
			title: 'CoreAudit: 1С · СУБД',
			logo: {
				src: './src/assets/coreaudit-mark.svg',
				alt: 'CoreAudit: 1С · СУБД',
			},
			head: [
				{
					tag: 'meta',
					attrs: {
						property: 'og:image',
						content: 'https://maximsamokhval.github.io/audit-checklist/og-coreaudit.png',
					},
				},
				{
					tag: 'meta',
					attrs: {
						property: 'og:image:width',
						content: '1200',
					},
				},
				{
					tag: 'meta',
					attrs: {
						property: 'og:image:height',
						content: '630',
					},
				},
				{
					tag: 'meta',
					attrs: {
						property: 'og:image:alt',
						content: 'CoreAudit: 1С · СУБД — Броня продакшену: аудит, SRE та тюнінг',
					},
				},
				{
					tag: 'meta',
					attrs: {
						name: 'twitter:image',
						content: 'https://maximsamokhval.github.io/audit-checklist/og-coreaudit.png',
					},
				},
				{
					tag: 'meta',
					attrs: {
						property: 'og:site_name',
						content: 'CoreAudit: 1С · СУБД',
					},
				},
			],
			description:
				'CoreAudit — польовий стандарт і інтерактивні чеклісти для аудиту, SRE та налаштування production-середовища 1С:Підприємство, MS SQL Server, PostgreSQL, Windows і Linux',
			defaultLocale: 'root',
			locales: {
				root: {
					label: 'Українська',
					lang: 'uk',
				},
			},
			customCss: ['./src/styles/custom.css'],
			social: [
				{ icon: 'github', label: 'GitHub', href: 'https://github.com/maximsamokhval/audit-checklist' },
				{ icon: 'telegram', label: 'Telegram', href: 'https://t.me/i_samokhval' },
				{ icon: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/in/maximsamokhval/' },
			],
			editLink: {
				baseUrl: 'https://github.com/maximsamokhval/audit-checklist/edit/main/',
			},
			lastUpdated: true,
			sidebar: [
				{ label: 'Початок', slug: 'index' },
				{
					label: 'Чеклісти та розслідування',
					collapsed: true,
					items: [
						{ label: 'Експрес-аудит сервера', slug: 'checklists/express-audit' },
						{ label: 'Ввід у продакшен', slug: 'checklists/production-readiness' },
						{ label: 'Аварійний triage (Runbooks)', slug: 'checklists/incident-triage' },
					],
				},
				{
					label: 'Операційна система',
					collapsed: true,
					items: [
						{ label: 'Windows Server', slug: 'os/windows' },
						{ label: 'Linux (1С та PostgreSQL)', slug: 'os/linux' },
					],
				},
				{
					label: '1С:Підприємство',
					collapsed: true,
					items: [
						{ label: 'Кластер, rac та служби', slug: 'platform-1c/cluster-and-services' },
						{ label: 'Код, запити та RLS', slug: 'platform-1c/code-and-query-audit' },
						{ label: 'Безпека й експлуатація', slug: 'platform-1c/security-and-ops' },
					],
				},
				{
					label: 'Бази даних',
					collapsed: true,
					items: [
						{ label: 'MS SQL: Налаштування', slug: 'databases/mssql-setup' },
						{ label: 'MS SQL: Діагностика і памʼять', slug: 'databases/mssql-diagnostics' },
						{ label: 'PostgreSQL: Налаштування', slug: 'databases/postgresql-setup' },
						{ label: 'PostgreSQL: Діагностика', slug: 'databases/postgresql-diagnostics' },
					],
				},
				{
					label: 'Технологічний журнал',
					collapsed: true,
					items: [
						{ label: 'Шаблони logcfg.xml', slug: 'tech-journal/configs' },
						{ label: 'Аналіз і звʼязка з СУБД', slug: 'tech-journal/analysis' },
						{ label: 'Довідник подій і властивостей', slug: 'tech-journal/reference' },
					],
				},
				{
					label: 'SRE, HA/DR та моніторинг',
					collapsed: true,
					items: [
						{ label: 'Метрики, SLO та інструменти', slug: 'monitoring/metrics-and-tools' },
						{ label: 'HA, Failover та DR (PITR)', slug: 'monitoring/ha-and-dr' },
					],
				},
				{
					label: 'Архітектура та кейси',
					collapsed: true,
					items: [
						{ label: 'Архітектура рішень, ATAM і COBIT 5', slug: 'architecture/solution-and-governance' },
						{ label: 'Інтеграції (AMQP/API) та CI/CD', slug: 'architecture/integrations-and-cicd' },
						{ label: 'Знеособлені кейси продакшену', slug: 'cases' },
					],
				},
				{ label: 'Про автора та Second Opinion', slug: 'about' },
				{ label: 'EN: DB SRE & Architecture', slug: 'en' },
			],
		}),
	],
});
