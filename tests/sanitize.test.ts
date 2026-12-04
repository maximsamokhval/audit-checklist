import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { sanitizeConfidential, normalizeStatus, escapeMdCell } from '../src/utils/sanitize.ts';

describe('sanitizeConfidential', () => {
	it('masks real IPv4, CIDR, port, and IPv6 addresses', () => {
		assert.equal(sanitizeConfidential('Host 10.12.4.55 failed'), 'Host [IP-приховано] failed');
		assert.equal(sanitizeConfidential('SQL on 192.168.100.14:1433'), 'SQL on [IP-приховано]');
		assert.equal(sanitizeConfidential('Subnet 172.16.0.0/16'), 'Subnet [IP-приховано]');
		assert.equal(sanitizeConfidential('Public DNS 195.24.15.8'), 'Public DNS [IP-приховано]');
		assert.equal(sanitizeConfidential('Connect [2001:db8::1]:5432'), 'Connect [IP-приховано]');
		assert.equal(sanitizeConfidential('Loopback [::1]:1541'), 'Loopback [IP-приховано]');
	});

	it('preserves software versions, file paths, timestamps, and public docs URLs', () => {
		assert.equal(
			sanitizeConfidential('Платформа 1С 8.3.25.1374, конфігурація ERP 2.5.17.120'),
			'Платформа 1С 8.3.25.1374, конфігурація ERP 2.5.17.120',
		);
		assert.equal(
			sanitizeConfidential('Драйвер MSOLEDBSQL 19.3.0.1 та SQL Server 16.0.1000.6'),
			'Драйвер MSOLEDBSQL 19.3.0.1 та SQL Server 16.0.1000.6',
		);
		assert.equal(
			sanitizeConfidential('Шлях C:\\Program Files\\1cv8\\8.3.25.1374\\bin о 12:30:45'),
			'Шлях C:\\Program Files\\1cv8\\8.3.25.1374\\bin о 12:30:45',
		);
		assert.equal(
			sanitizeConfidential('Доки: https://learn.microsoft.com/sql/ та https://postgresql.org/docs/'),
			'Доки: https://learn.microsoft.com/sql/ та https://postgresql.org/docs/',
		);
	});

	it('masks full URIs with credentials, connection strings, UNC, SQL instances, emails, and internal/cloud FQDNs', () => {
		assert.equal(
			sanitizeConfidential('Webhook https://svc_1c:Secret!@erp.acme.local/hs/api'),
			'Webhook [URI-приховано]',
		);
		assert.equal(
			sanitizeConfidential('Server=SQL-ERP01\\PROD;Database=ERP_PROD;User Id=sa;Password=MyPass!1'),
			'Server=[Секрет/хост-приховано];Database=[Секрет/хост-приховано];User Id=[Секрет/хост-приховано];Password=[Секрет/хост-приховано]',
		);
		assert.equal(
			sanitizeConfidential('Бекапи на \\\\fs01\\Backups\\База_1С'),
			'Бекапи на [UNC-приховано]',
		);
		assert.equal(
			sanitizeConfidential('Інстанс SQL-ERP01\\PROD та доменний CORP\\svc_1c'),
			'Інстанс [Хост/акаунт-приховано] та доменний [Хост/акаунт-приховано]',
		);
		assert.equal(
			sanitizeConfidential('Алерти на admin@holding.com.ua та azure sql-erp.database.windows.net'),
			'Алерти на [Email-приховано] та azure [Хост-приховано]',
		);
		assert.equal(
			sanitizeConfidential('Хост srv-1c-01.holding.com.ua перевантажений'),
			'Хост [Хост-приховано] перевантажений',
		);
		assert.equal(
			sanitizeConfidential('rac --infobase-pwd=TopSecret123'),
			'rac --infobase-pwd=[Пароль-приховано]',
		);
	});

	it('leaves string untouched when anonymize is false', () => {
		const raw = '10.12.4.55 admin@company.ua';
		assert.equal(sanitizeConfidential(raw, false), raw);
	});
});

describe('helpers', () => {
	it('normalizes status safely', () => {
		assert.equal(normalizeStatus('ok'), 'ok');
		assert.equal(normalizeStatus('fail'), 'fail');
		assert.equal(normalizeStatus('XSS_PAYLOAD'), 'pending');
	});

	it('escapes markdown table pipes and newlines', () => {
		assert.equal(escapeMdCell(' a | b\nc '), 'a \\| b c');
	});
});
