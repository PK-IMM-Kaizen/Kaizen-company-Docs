// Tambahkan base path (mis. /Kaizen-company-Docs untuk GitHub Pages) ke tautan internal yang
// ditulis absolut (`/database/`). Berlaku untuk tautan Markdown dan atribut href komponen MDX.
export const withBase = (base, url) => {
	const b = base.replace(/\/$/, '');
	if (!b || typeof url !== 'string' || !url.startsWith('/') || url.startsWith('//')) return url;
	if (url === b || url.startsWith(`${b}/`)) return url;
	return `${b}${url}`;
};

export function remarkBaseLinks({ base = '/' } = {}) {
	return (tree) => {
		const walk = (node) => {
			if (node.type === 'link' || node.type === 'definition') node.url = withBase(base, node.url);
			if ((node.type === 'mdxJsxFlowElement' || node.type === 'mdxJsxTextElement') && node.attributes) {
				for (const a of node.attributes) if (a.name === 'href' && typeof a.value === 'string') a.value = withBase(base, a.value);
			}
			(node.children || []).forEach(walk);
		};
		walk(tree);
	};
}
