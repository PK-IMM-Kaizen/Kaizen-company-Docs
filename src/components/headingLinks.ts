// Klik ikon tautan di samping judul: salin URL bagian itu ke clipboard, lalu tetap pindah ke bagian tersebut.
const toast = document.createElement('div');
toast.className = 'kz-toast';
toast.setAttribute('role', 'status');
toast.setAttribute('aria-live', 'polite');
document.body.append(toast);
let timer: number | undefined;

for (const link of document.querySelectorAll<HTMLAnchorElement>('.sl-markdown-content .sl-anchor-link')) {
	link.addEventListener('click', async () => {
		try {
			await navigator.clipboard.writeText(link.href);
			toast.textContent = 'Tautan bagian disalin';
		} catch {
			toast.textContent = 'Tautan tidak bisa disalin otomatis; salin dari address bar';
		}
		toast.dataset.show = '';
		clearTimeout(timer);
		timer = window.setTimeout(() => delete toast.dataset.show, 2000);
	});
}
export {};
