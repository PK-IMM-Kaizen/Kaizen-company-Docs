// Ubah blok ```mermaid menjadi kontainer yang dirender di browser (src/components/diagrams.ts),
// sebelum Expressive Code memprosesnya sebagai kode biasa.
const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export { escape };
export function remarkMermaid() {
	const walk = (node) => {
		(node.children || []).forEach((child, i) => {
			if (child.type === 'code' && child.lang === 'mermaid') {
				// Judul opsional: ```mermaid title="ERD keseluruhan"
				const title = /title="([^"]+)"/.exec(child.meta || '')?.[1] || 'Diagram';
				node.children[i] = {
					type: 'html',
					value: `<figure class="kz-diagram not-content" data-title="${escape(title)}"><pre class="kz-mermaid">${escape(child.value)}</pre></figure>`,
				};
			} else walk(child);
		});
	};
	return walk;
}
