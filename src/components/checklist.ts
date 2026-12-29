// Checklist progres: status centang disimpan di localStorage per id checklist.
for (const list of document.querySelectorAll<HTMLElement>('[data-kz-checklist]')) {
	const key = `kz-checklist:${list.dataset.kzChecklist}`;
	const boxes = [...list.querySelectorAll<HTMLInputElement>('input[type="checkbox"]')];
	const bar = list.querySelector<HTMLElement>('[data-bar]')!;
	const label = list.querySelector<HTMLElement>('[data-label]')!;
	const saved: string[] = JSON.parse(localStorage.getItem(key) || '[]');
	boxes.forEach((b) => (b.checked = saved.includes(b.value)));
	const update = () => {
		const done = boxes.filter((b) => b.checked);
		localStorage.setItem(key, JSON.stringify(done.map((b) => b.value)));
		const pct = Math.round((done.length / boxes.length) * 100);
		bar.style.width = `${pct}%`;
		bar.parentElement!.setAttribute('aria-valuenow', String(pct));
		label.textContent = `${done.length} dari ${boxes.length} selesai`;
		list.toggleAttribute('data-complete', done.length === boxes.length);
	};
	boxes.forEach((b) => b.addEventListener('change', update));
	list.querySelector('[data-reset]')?.addEventListener('click', () => {
		boxes.forEach((b) => (b.checked = false));
		update();
	});
	update();
}

export {};
