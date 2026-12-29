// Konfigurasi Expressive Code (syntax highlighting berbasis Shiki).
import { defineEcConfig } from '@astrojs/starlight/expressive-code';
import { pluginLineNumbers } from '@expressive-code/plugin-line-numbers';

export default defineEcConfig({
	plugins: [pluginLineNumbers()],
	// Nomor baris hanya dipakai bila blok kode menulis `showLineNumbers`.
	defaultProps: { showLineNumbers: false },
	styleOverrides: { borderRadius: '10px', codeFontSize: '0.875rem' },
});
