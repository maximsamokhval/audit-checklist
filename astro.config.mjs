// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

// https://astro.build/config
export default defineConfig({
	site: 'https://maximsamokhval.github.io',
	base: '/audit-checklist',
	integrations: [
		starlight({
			title: 'Справочник. Настройки рабочего окружения',
			description: 'Сборник полезной информации по настройке рабочего окружения',
			defaultLocale: 'root',
			locales: {
				root: {
					label: 'Русский',
					lang: 'ru',
				},
			},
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
					label: 'SQL Docs',
					items: [
						{ label: 'MS SQL', slug: 'sql/ms-sql' },
						{ label: 'MS SQL (troubleshooting)', slug: 'sql/ms-sql-troubleshooting' },
						{ label: 'PostgreSQL', slug: 'sql/postgresql' },
						{ label: 'Лайфхаки', slug: 'sql/lifehacks' },
					],
				},
				{
					label: '1С:Предприятие',
					items: [{ label: 'Настройка', slug: '1c-server' }],
				},
				{
					label: 'Windows',
					items: [{ label: 'Настройка', slug: 'windows' }],
				},
				{
					label: 'Технологический журнал',
					items: [
						{ label: 'Настройка', slug: 'tech-journal' },
						{ label: 'Анализ', slug: 'tech-journal/analyse' },
					],
				},
				{ label: 'Мониторинг', slug: 'monitoring' },
				{ label: 'Заметки', slug: 'notes' },
				{ label: 'Про сайт', slug: 'about' },
			],
		}),
	],
});
