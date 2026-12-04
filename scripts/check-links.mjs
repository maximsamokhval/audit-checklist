/**
 * Validates all internal links, hash anchors, and asset references in the built dist/ output.
 */
import fs from 'node:fs';
import path from 'node:path';

const DIST_DIR = path.resolve('dist');
const BASE_PATH = '/audit-checklist';

/**
 * Recursively collects all file paths under a directory.
 * @param {string} dir
 * @returns {string[]}
 */
function walkDir(dir) {
	const results = [];
	for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
		const fullPath = path.join(dir, entry.name);
		if (entry.isDirectory()) {
			results.push(...walkDir(fullPath));
		} else {
			results.push(fullPath);
		}
	}
	return results;
}

/**
 * Builds an index of built HTML pages (their public URLs and anchor IDs) and raw asset paths.
 */
function indexDistOutput() {
	const allFiles = walkDir(DIST_DIR);
	const fileSet = new Set();
	const pageIds = new Map();

	for (const filePath of allFiles) {
		const rel = '/' + path.relative(DIST_DIR, filePath).split(path.sep).join('/');
		fileSet.add(rel);

		if (filePath.endsWith('.html')) {
			const html = fs.readFileSync(filePath, 'utf8');
			const ids = new Set();
			for (const match of html.matchAll(/\sid=(["'])([^"']+)\1/g)) {
				ids.add(match[2]);
			}
			pageIds.set(rel, ids);
		}
	}
	return { fileSet, pageIds };
}

/**
 * Resolves an internal URL path (with optional BASE_PATH) to a file relative to DIST_DIR.
 * @param {string} urlPath
 * @param {Set<string>} fileSet
 * @returns {string | null}
 */
function resolveToDistFile(urlPath, fileSet) {
	let localPath = urlPath;
	if (localPath === BASE_PATH || localPath === `${BASE_PATH}/`) {
		localPath = '/index.html';
	} else if (localPath.startsWith(`${BASE_PATH}/`)) {
		localPath = localPath.slice(BASE_PATH.length);
	} else {
		return null;
	}

	const candidates = [
		localPath,
		localPath.endsWith('/') ? `${localPath}index.html` : `${localPath}/index.html`,
		`${localPath}.html`,
	];
	for (const candidate of candidates) {
		if (fileSet.has(candidate)) return candidate;
	}
	return null;
}

function main() {
	if (!fs.existsSync(DIST_DIR)) {
		console.error('dist/ directory not found. Run `npm run build` first.');
		process.exit(1);
	}

	const { fileSet, pageIds } = indexDistOutput();
	const errors = [];
	let checkedRefs = 0;

	for (const [pageRel, currentIds] of pageIds.entries()) {
		// Skip Astro internals or search UI fragments if any; validate all HTML pages.
		const html = fs.readFileSync(path.join(DIST_DIR, pageRel.slice(1)), 'utf8');

		for (const match of html.matchAll(/\s(href|src)=(["'])([^"']+)\2/g)) {
			const attr = match[1];
			const rawValue = match[3].trim();

			if (
				!rawValue ||
				rawValue.startsWith('http://') ||
				rawValue.startsWith('https://') ||
				rawValue.startsWith('mailto:') ||
				rawValue.startsWith('tel:') ||
				rawValue.startsWith('data:') ||
				rawValue.startsWith('javascript:')
			) {
				continue;
			}

			checkedRefs += 1;

			if (rawValue.startsWith('#')) {
				const fragment = decodeURIComponent(rawValue.slice(1));
				if (fragment && !currentIds.has(fragment)) {
					errors.push(`${pageRel}: broken same-page anchor #${fragment}`);
				}
				continue;
			}

			const [pathAndQuery, rawHash = ''] = rawValue.split('#');
			const cleanPath = pathAndQuery.split('?')[0];
			const decodedPath = decodeURIComponent(cleanPath);

			const targetRel = cleanPath.startsWith('/')
				? resolveToDistFile(decodedPath, fileSet)
				: resolveToDistFile(
						path.posix.resolve(path.posix.dirname(`${BASE_PATH}${pageRel}`), decodedPath),
						fileSet,
					);

			if (!targetRel) {
				errors.push(`${pageRel}: broken ${attr}="${rawValue}"`);
				continue;
			}

			if (rawHash) {
				const fragment = decodeURIComponent(rawHash);
				const targetIds = pageIds.get(targetRel);
				if (targetIds && !targetIds.has(fragment)) {
					errors.push(`${pageRel}: broken anchor #${fragment} in ${attr}="${rawValue}"`);
				}
			}
		}
	}

	if (errors.length > 0) {
		console.error(`Link check failed with ${errors.length} error(s):`);
		for (const err of errors) {
			console.error(`  - ${err}`);
		}
		process.exit(1);
	}

	console.log(`Link check passed: ${pageIds.size} HTML pages, ${checkedRefs} internal references verified.`);
}

main();
