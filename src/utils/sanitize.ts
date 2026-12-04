export type AuditItemStatus = 'pending' | 'ok' | 'fail' | 'na';

const VALID_STATUSES = new Set<string>(['pending', 'ok', 'fail', 'na']);

export function normalizeStatus(value: unknown): AuditItemStatus {
	return typeof value === 'string' && VALID_STATUSES.has(value) ? (value as AuditItemStatus) : 'pending';
}

export function readAnonymizePreference(storageKey = 'audit-report-anonymize'): boolean {
	try {
		return localStorage.getItem(storageKey) !== 'false';
	} catch {
		return true;
	}
}

export function readNoPersistPreference(storageKey = 'audit-no-persist'): boolean {
	try {
		return sessionStorage.getItem(storageKey) === 'true';
	} catch {
		return false;
	}
}

export function clearAllAuditStorage(): number {
	let cleared = 0;
	try {
		const keysToRemove: string[] = [];
		for (let i = 0; i < localStorage.length; i += 1) {
			const key = localStorage.key(i);
			if (key && key.startsWith('audit-')) {
				keysToRemove.push(key);
			}
		}
		keysToRemove.forEach((key) => {
			localStorage.removeItem(key);
			cleared += 1;
		});
	} catch {
		// Ignore storage restrictions.
	}
	return cleared;
}

export function escapeMdCell(value: string): string {
	return value.replace(/\|/g, '\\|').replace(/\r?\n/g, ' ').trim();
}

const VERSION_PREFIX_RE =
	/(?:^|[\s(,;:/])(?:1[сc]|erp|утп|унф|бсп|зуп|buh|bas|msole?dbsql|odbc|jdbc|oledb|sql\s*server|ms\s*sql|postgres(?:ql)?|pg|windows(?:\s*server)?|linux|kernel|ubuntu|debian|rhel|centos|oracle|java|node|v\.?|ver\.?|version|версі[яїює]|реліз|release|platform|платформ[аи]|конфігураці[яї]|сумісність|build|cu|sp)\s*[:=#-]*\s*$/i;

const IPV4_CANDIDATE_RE = /\b(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})(?:\/(\d{1,2}))?(?::(\d{1,5}))?\b/g;

function isValidOctet(segment: string): boolean {
	if (segment.length > 1 && segment.startsWith('0')) return false;
	const n = Number(segment);
	return Number.isInteger(n) && n >= 0 && n <= 255;
}

const FILE_OR_REGISTRY_PREFIXES = new Set([
	'c',
	'd',
	'e',
	'f',
	'g',
	'h',
	'z',
	'hkcu',
	'hklm',
	'hkcr',
	'hku',
	'hkey_local_machine',
	'hkey_current_user',
	'hkey_classes_root',
	'src',
	'dist',
	'etc',
	'var',
	'usr',
	'opt',
	'nt',
]);

export function sanitizeConfidential(value: string, anonymize = true): string {
	if (!anonymize || !value) return value;

	let result = value;

	// 1. URI with embedded credentials (must run BEFORE email masking).
	result = result.replace(/\b[a-z][a-z0-9+.-]*:\/\/[^\s:@/?#]+:[^\s@/?#]+@[^\s]+/gi, '[URI-приховано]');

	// 2. Bearer / API tokens in headers or curl snippets.
	result = result.replace(/\b(Authorization\s*:\s*Bearer\s+)[^\s;,"']+/gi, '$1[Токен-приховано]');

	// 3. CLI password flags (--pwd=..., --infobase-pwd=..., -P...).
	result = result.replace(
		/(--?(?:infobase-pwd|cluster-pwd|pwd|password|pass)\s*[=:]\s*)("[^"]*"|'[^']*'|[^\s;]+)/gi,
		'$1[Пароль-приховано]',
	);

	// 4. Connection string sensitive key-value pairs (exclude CLI flags like --infobase-pwd= already masked).
	result = result.replace(
		/(?<![-\w])((?:Data Source|Server|Host|Addr|Address|Initial Catalog|Database|User\s*Id|Uid|Password|Pwd)\s*=\s*)(?!\[(?:Секрет|Пароль))([^;\r\n]+)/gi,
		'$1[Секрет/хост-приховано]',
	);

	// 5. UNC paths (\\host\share\..., supports Unicode/Cyrillic).
	result = result.replace(/\\\\[A-Za-z0-9\p{L}_.-]+(?:\\[^\s\\]+)*/gu, '[UNC-приховано]');

	// 6. Named SQL / AD domain\account tokens (SERVER\INSTANCE, DOMAIN\user) while sparing drive paths, registry hives & NT Service.
	result = result.replace(
		/(?<![\\/:])\b([A-Za-z0-9_.-]{2,32})\\([A-Za-z0-9_.$@#-]{2,64})\b(?![\\])/g,
		(match, left: string, _right: string, offset: number, full: string) => {
			if (FILE_OR_REGISTRY_PREFIXES.has(left.toLowerCase())) return match;
			const clauseStart = Math.max(
				full.lastIndexOf('\n', offset),
				full.lastIndexOf(';', offset),
				full.lastIndexOf(',', offset),
				full.lastIndexOf('=', offset),
			);
			const clauseBefore = full.slice(clauseStart + 1, offset);
			if (/(?:[A-Za-z]:\\|NT\s+Service\\|HKEY_|HKLM\\|HKCU\\)/i.test(clauseBefore)) return match;
			if (/NT\s+Service\s*$/i.test(clauseBefore) || /[%\\]$/.test(clauseBefore)) return match;
			return '[Хост/акаунт-приховано]';
		},
	);

	// 7. Bracketed IPv6 or uncompressed/compressed IPv6 addresses (careful not to hit HH:MM:SS timestamps).
	result = result.replace(/\[(?:[0-9a-fA-F]{0,4}:){2,7}[0-9a-fA-F]{0,4}\](?::\d{1,5})?/g, '[IP-приховано]');
	result = result.replace(
		/(?<![A-Za-z0-9:])(?:[0-9a-fA-F]{1,4}:){2,7}(?:[0-9a-fA-F]{0,4}|:[0-9a-fA-F]{1,4})(?![A-Za-z0-9:])/g,
		(match) => {
			// Skip pure 3-group numeric colon sequences that look like HH:MM:SS timestamps (e.g. 12:30:45).
			if (/^\d{2}:\d{2}:\d{2}$/.test(match)) return match;
			return '[IP-приховано]';
		},
	);

	// 8. Email addresses.
	result = result.replace(/\b[A-Za-z0-9\p{L}._%+-]+@[A-Za-z0-9\p{L}.-]+\.[A-Za-z]{2,}\b/gu, '[Email-приховано]');

	// 9. Cloud endpoints & internal-domain FQDNs.
	result = result.replace(
		/\b[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.(?:database\.windows\.net|rds\.amazonaws\.com|blob\.core\.windows\.net|compute\.amazonaws\.com|yandexcloud\.net|cloudapp\.azure\.com|supabase\.co)\b/gi,
		'[Хост-приховано]',
	);
	result = result.replace(
		/\b[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.(?:local|internal|corp|lan|intranet|loc|home|domain|ad|office)\b/gi,
		'[Хост-приховано]',
	);
	result = result.replace(
		/\b(?:srv|db|sql|pg|rds|erp|ras|rmngr|rphost|dc|fs|nas|prod|stage|uat)[-_][a-z0-9-]+(?:\.[a-z0-9-]+){2,}\b/gi,
		'[Хост-приховано]',
	);

	// 10. Strict IPv4 check that avoids software versions like `ERP 2.5.17.120` or `MSOLEDBSQL 19.3.0.1` or `8.3.25.1374`.
	result = result.replace(
		IPV4_CANDIDATE_RE,
		(match, a: string, b: string, c: string, d: string, cidr: string | undefined, port: string | undefined, offset: number, full: string) => {
			if (!isValidOctet(a) || !isValidOctet(b) || !isValidOctet(c) || !isValidOctet(d)) {
				return match;
			}
			if (cidr !== undefined && Number(cidr) > 32) return match;
			if (port !== undefined && (Number(port) < 1 || Number(port) > 65535)) return match;

			const lookbackStart = Math.max(0, offset - 36);
			const prefix = full.slice(lookbackStart, offset);
			if (VERSION_PREFIX_RE.test(prefix) && !cidr && !port) {
				return match;
			}
			return '[IP-приховано]';
		},
	);

	return result;
}
