// Teks tebal yang berupa label status, boleh diikuti ":" atau spasi, (Terkonfirmasi, Belum terverifikasi, Direncanakan,
// Perlu keputusan) diberi kelas badge. Teksnya tetap sama, jadi tetap terbaca di GitHub.
// Urutan penting: label yang lebih panjang ("not verified") dicek sebelum awalannya ("verified").
const LABELS = [
	['belum terverifikasi', 'unverified'],
	['terkonfirmasi', 'confirmed'],
	['direncanakan', 'planned'],
	['perlu keputusan', 'decision'],
	['not verified', 'unverified'],
	['not configured', 'missing'],
	['verified', 'confirmed'],
	['confirmed', 'confirmed'],
	['blocked', 'blocked'],
	['recommendation', 'planned'],
	['pending decision', 'decision'],
];
const textOf = (n) => (n.type === 'text' ? n.value : (n.children || []).map(textOf).join(''));

export function remarkStatusBadges() {
	const walk = (node) => {
		for (const child of node.children || []) {
			if (child.type === 'strong') {
				const t = textOf(child).trim().toLowerCase();
				const hit = LABELS.find(([label]) => t === label || /^[:.\s]/.test(t.slice(label.length)) && t.startsWith(label));
				if (hit) {
					child.data = { ...child.data, hProperties: { className: ['kz-status', `kz-status--${hit[1]}`] } };
					continue;
				}
			}
			walk(child);
		}
	};
	return walk;
}
