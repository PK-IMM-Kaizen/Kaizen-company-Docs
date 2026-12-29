// Teks tebal yang diawali label status (Terkonfirmasi, Belum terverifikasi, Direncanakan,
// Perlu keputusan) diberi kelas badge. Teksnya tetap sama, jadi tetap terbaca di GitHub.
const LABELS = [
	['belum terverifikasi', 'unverified'],
	['terkonfirmasi', 'confirmed'],
	['direncanakan', 'planned'],
	['perlu keputusan', 'decision'],
];
const textOf = (n) => (n.type === 'text' ? n.value : (n.children || []).map(textOf).join(''));

export function remarkStatusBadges() {
	const walk = (node) => {
		for (const child of node.children || []) {
			if (child.type === 'strong') {
				const t = textOf(child).trim().toLowerCase();
				const hit = LABELS.find(([label]) => t.startsWith(label));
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
