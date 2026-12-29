// Ubah blok ```mermaid menjadi kontainer yang dirender di browser (src/components/diagrams.ts),
// sebelum Expressive Code memprosesnya sebagai kode biasa.
const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function remarkMermaid() {
	const walk = (node) => {
		(node.children || []).forEach((child, i) => {
			if (child.type === 'code' && child.lang === 'mermaid') {
				node.children[i] = {
					type: 'html',
					value: `<figure class="kz-diagram not-content"><pre class="kz-mermaid" aria-label="Diagram">${escape(child.value)}</pre></figure>`,
				};
			} else walk(child);
		});
	};
	return walk;
}
