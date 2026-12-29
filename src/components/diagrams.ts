// Diagram Mermaid: dirender di browser (dimuat hanya bila halaman punya diagram), mengikuti tema,
// dan bisa dibuka di dialog dengan zoom (tombol, roda mouse + Ctrl, keyboard) dan geser (drag).
import DOMPurify from 'dompurify';

const figures = [...document.querySelectorAll<HTMLElement>('.kz-diagram')];

if (figures.length) {
	const sources = figures.map((f) => f.querySelector('.kz-mermaid')!.textContent!);
	let counter = 0;

	const render = async () => {
		const { default: mermaid } = await import('mermaid');
		const dark = document.documentElement.dataset.theme === 'dark';
		mermaid.initialize({
			startOnLoad: false,
			suppressErrorRendering: true,
			securityLevel: 'strict',
			theme: 'base',
			fontFamily: 'Inter Variable, system-ui, sans-serif',
			themeVariables: dark
				? { primaryColor: '#3a1415', primaryTextColor: '#fff6dc', primaryBorderColor: '#f9cc57', lineColor: '#d4b9b5', secondaryColor: '#2a0d0e', tertiaryColor: '#1d0909', background: '#160707', mainBkg: '#3a1415', textColor: '#fff6dc' }
				: { primaryColor: '#fff6dc', primaryTextColor: '#2a0d0e', primaryBorderColor: '#661718', lineColor: '#8a3a3b', secondaryColor: '#fdf0e6', tertiaryColor: '#ffffff', background: '#ffffff', mainBkg: '#fff6dc', textColor: '#2a0d0e' },
		});
		await Promise.all(
			figures.map(async (fig, i) => {
				if (!fig.querySelector('.kz-diagram__source')) addSource(fig, sources[i]);
				let stage = fig.querySelector<HTMLElement>('.kz-diagram__stage');
				try {
					await mermaid.parse(sources[i]);
					const { svg } = await mermaid.render(`kz-mermaid-${counter++}`, sources[i]);
					if (!stage) {
						stage = document.createElement('div');
						stage.className = 'kz-diagram__stage';
						stage.setAttribute('role', 'img');
						stage.setAttribute('aria-label', fig.dataset.title || 'Diagram');
						fig.querySelector('.kz-mermaid')!.replaceWith(stage);
						const btn = document.createElement('button');
						btn.type = 'button';
						btn.className = 'kz-diagram__open';
						btn.textContent = 'Perbesar diagram';
						btn.addEventListener('click', () => openViewer(stage!));
						fig.prepend(btn);
					}
					// Lapisan kedua di atas securityLevel 'strict': SVG disanitasi sebelum masuk DOM.
					const clean = DOMPurify.sanitize(svg, {
						USE_PROFILES: { svg: true, svgFilters: true, html: true },
						ADD_TAGS: ['foreignObject'],
						RETURN_DOM_FRAGMENT: true,
					});
					if (!clean?.firstChild) throw new Error('SVG kosong setelah sanitasi');
					stage.replaceChildren(clean);
					fig.classList.remove('kz-diagram--error');
				} catch (err) {
					// Sumber diagram tidak valid: tampilkan pesan dan sumbernya, jangan diagram kosong.
					console.error('Diagram gagal dirender', err);
					fig.classList.add('kz-diagram--error');
					fig.querySelector<HTMLDetailsElement>('.kz-diagram__source')!.open = true;
				}
			})
		);
	};

	const addSource = (fig: HTMLElement, source: string) => {
		const details = document.createElement('details');
		details.className = 'kz-diagram__source';
		details.innerHTML = '<summary>Lihat sumber diagram (Mermaid)</summary><div class="kz-diagram__source-body"><button type="button">Salin sumber</button><pre><code></code></pre></div>';
		details.querySelector('code')!.textContent = source;
		const copy = details.querySelector('button')!;
		copy.addEventListener('click', async () => {
			try {
				await navigator.clipboard.writeText(source);
				copy.textContent = 'Tersalin';
			} catch {
				copy.textContent = 'Gagal menyalin';
			}
			setTimeout(() => (copy.textContent = 'Salin sumber'), 1500);
		});
		fig.append(details);
	};

	const openViewer = (stage: HTMLElement) => {
		const dialog = document.createElement('dialog');
		dialog.className = 'kz-viewer';
		dialog.setAttribute('aria-label', 'Tampilan diagram');
		dialog.innerHTML = `
			<div class="kz-viewer__bar">
				<span>Seret untuk menggeser. Ctrl + roda mouse atau tombol untuk zoom.</span>
				<div>
					<button type="button" data-z="-1" aria-label="Perkecil">−</button>
					<output aria-live="polite">100%</output>
					<button type="button" data-z="1" aria-label="Perbesar">+</button>
					<button type="button" data-z="0">Reset</button>
					<button type="button" data-close>Tutup</button>
				</div>
			</div>
			<div class="kz-viewer__canvas" tabindex="0" aria-label="Area diagram, gunakan tombol panah untuk menggeser dan + atau − untuk zoom"><div class="kz-viewer__inner"></div></div>`;
		const inner = dialog.querySelector<HTMLElement>('.kz-viewer__inner')!;
		const canvas = dialog.querySelector<HTMLElement>('.kz-viewer__canvas')!;
		const out = dialog.querySelector('output')!;
		inner.replaceChildren(...[...stage.childNodes].map((n) => n.cloneNode(true)));
		let scale = 1, x = 0, y = 0;
		const apply = () => {
			inner.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
			out.textContent = `${Math.round(scale * 100)}%`;
		};
		const zoom = (dir: number) => {
			scale = dir === 0 ? 1 : Math.min(4, Math.max(0.4, +(scale * (dir > 0 ? 1.25 : 0.8)).toFixed(3)));
			if (dir === 0) x = y = 0;
			apply();
		};
		dialog.querySelectorAll<HTMLButtonElement>('[data-z]').forEach((b) => b.addEventListener('click', () => zoom(+b.dataset.z!)));
		dialog.querySelector('[data-close]')!.addEventListener('click', () => dialog.close());
		dialog.addEventListener('close', () => dialog.remove());
		canvas.addEventListener('wheel', (e) => { if (e.ctrlKey) { e.preventDefault(); zoom(e.deltaY < 0 ? 1 : -1); } }, { passive: false });
		canvas.addEventListener('keydown', (e) => {
			const step = 40;
			const map: Record<string, () => void> = {
				ArrowLeft: () => (x += step), ArrowRight: () => (x -= step), ArrowUp: () => (y += step), ArrowDown: () => (y -= step),
				'+': () => zoom(1), '=': () => zoom(1), '-': () => zoom(-1), '0': () => zoom(0),
			};
			if (map[e.key]) { e.preventDefault(); map[e.key](); apply(); }
		});
		let drag: { px: number; py: number } | null = null;
		canvas.addEventListener('pointerdown', (e) => { drag = { px: e.clientX - x, py: e.clientY - y }; canvas.setPointerCapture(e.pointerId); });
		canvas.addEventListener('pointermove', (e) => { if (drag) { x = e.clientX - drag.px; y = e.clientY - drag.py; apply(); } });
		canvas.addEventListener('pointerup', () => (drag = null));
		document.body.append(dialog);
		dialog.showModal();
		canvas.focus();
	};

	render().catch((err) => {
		// Modul Mermaid gagal dimuat (mis. jaringan): tampilkan sumber sebagai teks.
		console.error('Mermaid gagal dimuat', err);
		figures.forEach((f) => f.classList.add('kz-diagram--error'));
	});
	// Render ulang saat tema berganti.
	new MutationObserver(() => render()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
}

export {};
