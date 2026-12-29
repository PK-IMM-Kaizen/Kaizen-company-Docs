// Pemindaian sebelum publikasi: secret, data pribadi, dan file yang tidak boleh ada di repository publik.
// Memindai file yang dilacak Git (atau semua file teks di luar node_modules/dist bila Git tidak tersedia).
import { execSync } from 'node:child_process';
import { readFileSync, statSync } from 'node:fs';

const files = (() => {
	try {
		return execSync('git ls-files --cached --others --exclude-standard', { encoding: 'utf8' }).split('\n').filter(Boolean);
	} catch {
		console.error('validate: git tidak tersedia');
		process.exit(2);
	}
})();

const FORBIDDEN_PATHS = [
	[/(^|\/)\.env(\.|$)(?!example)/, 'file .env'],
	[/(^|\/)\.mcp\.json$/, 'konfigurasi lokal alat bantu'],
	[/(^|\/)docs\/internal\//, 'dokumen internal'],
	[/FINAL_AUDIT/i, 'laporan audit internal'],
	[/\.(sql|dump|bak|csv|zip|tar|gz|7z)$/i, 'backup atau ekspor data'],
	// Folder atau file backup (bukan halaman dokumentasi yang membahas backup, mis. backup-recovery/).
	[/(^|\/)(backups?|v1-backup|s5-backup)(\/|$)|v1-map|\.(backup|bak)$/i, 'backup atau pemetaan Storage'],
];
const PATTERNS = [
	[/eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/, 'JWT / API key Supabase'],
	[/\bsb_(secret|publishable)_[A-Za-z0-9_-]{10,}/, 'API key Supabase'],
	[/\b(sk|rk)_(live|test)_[A-Za-z0-9]{10,}/, 'secret key'],
	[/\bgh[pousr]_[A-Za-z0-9]{30,}/, 'token GitHub'],
	[/-----BEGIN [A-Z ]*PRIVATE KEY-----/, 'private key'],
	[/\b[a-z]{20}\.supabase\.co\b/, 'URL project Supabase'],
	[/[?&](token|X-Amz-Signature|sig)=[A-Za-z0-9%._-]{16,}/i, 'signed URL atau token di URL'],
	[/(?<![\w.-])(\+?62|0)8\d{8,11}(?!\d)/, 'nomor HP'],
	[/[A-Za-z0-9._%+-]+@(?!contoh\.test\b|example\.(com|org)\b|anthropic\.com\b)[A-Za-z0-9.-]+\.[a-z]{2,}/, 'alamat email'],
	[/(service_role_key|LOGIN_GUARD_SECRET|SUPABASE_SERVICE_ROLE_KEY)\s*[=:]\s*["']?[A-Za-z0-9_\-.]{12,}/, 'nilai secret'],
];
// Tambahan lokal (tidak di-commit): satu pola per baris, misalnya nama orang atau project ref.
let extra = [];
try {
	extra = readFileSync('.validate-local', 'utf8').split('\n').map((s) => s.trim()).filter((s) => s && !s.startsWith('#'))
		.map((s) => [new RegExp(s, 'i'), 'pola lokal']);
} catch {}

const TEXT = /\.(md|mdx|astro|ts|mjs|js|json|css|ya?ml|txt|html|svg)$|^[^.]+$/i;
const problems = [];
for (const f of files) {
	if (f.startsWith('node_modules/') || f.startsWith('dist/') || f === 'package-lock.json' || f === 'scripts/validate.mjs') continue;
	for (const [re, why] of FORBIDDEN_PATHS) if (re.test(f)) problems.push(`${f}: ${why}`);
	if (!TEXT.test(f)) continue;
	try { if (statSync(f).size > 2_000_000) continue; } catch { continue; }
	readFileSync(f, 'utf8').split('\n').forEach((line, i) => {
		for (const [re, why] of [...PATTERNS, ...extra]) if (re.test(line)) problems.push(`${f}:${i + 1}: ${why}`);
	});
}
// Gambar: metadata EXIF/GPS tidak boleh ada.
for (const f of files.filter((f) => /\.(jpe?g|png|webp)$/i.test(f))) {
	const buf = readFileSync(f);
	if (buf.includes(Buffer.from('Exif\0\0')) || buf.includes(Buffer.from('GPS'))) problems.push(`${f}: gambar memuat metadata EXIF/GPS`);
}

if (problems.length) {
	console.error(`validate: ${problems.length} temuan`);
	for (const p of problems) console.error(`  ${p}`);
	process.exit(1);
}
console.log(`validate: ${files.length} file diperiksa, tidak ada temuan`);
