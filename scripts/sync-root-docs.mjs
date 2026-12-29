// CHANGELOG.md dan CONTRIBUTING.md di root adalah sumber tunggal (dibaca di GitHub).
// Skrip ini menyalinnya ke content collection sebelum dev/build, dengan frontmatter dan tautan portal.
import { readFileSync, writeFileSync } from 'node:fs';

const pages = [
	['CHANGELOG.md', 'src/content/docs/changelog.md', 'Changelog', 'Riwayat perubahan dokumentasi.'],
	['CONTRIBUTING.md', 'src/content/docs/contributing.md', 'Berkontribusi', 'Cara berkontribusi dan aturan isi repository publik ini.'],
];
// Tautan GitHub (src/content/docs/<slug>/index.md#x, CHANGELOG.md, README.md) -> path portal.
const toPortal = (link) => {
	const [path, frag] = link.split('#');
	const hash = frag ? `#${frag}` : '';
	let m;
	if ((m = path.match(/^src\/content\/docs\/(.+?)(?:\/index)?\.mdx?$/))) return `/${m[1]}/${hash}`;
	if (path === 'CHANGELOG.md') return `/changelog/${hash}`;
	if (path === 'CONTRIBUTING.md') return `/contributing/${hash}`;
	if (path === 'README.md') return `/${hash}`;
	if (path === '') return hash;
	return link;
};
for (const [src, dst, title, description] of pages) {
	const body = readFileSync(src, 'utf8')
		.replace(/^# .*\n+/, '')
		.replace(/\]\(((?!https?:|mailto:|#)[^)\s]+)\)/g, (_, l) => `](${toPortal(l)})`);
	writeFileSync(dst, `---\ntitle: ${JSON.stringify(title)}\ndescription: ${JSON.stringify(description)}\n# File ini dibuat oleh scripts/sync-root-docs.mjs dari ${src}. Jangan diedit langsung.\neditUrl: false\n---\n\n${body}`);
}
console.log('sync-root-docs: CHANGELOG dan CONTRIBUTING disalin ke content collection');
