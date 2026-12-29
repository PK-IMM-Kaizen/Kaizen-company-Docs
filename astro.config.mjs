// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import { unified } from '@astrojs/markdown-remark';
import starlightImageZoom from 'starlight-image-zoom';
import starlightLinksValidator from 'starlight-links-validator';
import { remarkMermaid } from './src/plugins/remark-mermaid.mjs';
import { remarkStatusBadges } from './src/plugins/remark-status-badges.mjs';

const REPO = 'https://github.com/PK-IMM-Kaizen/Kaizen-company-Docs';

// URL publik portal belum ditetapkan (lihat halaman Deployment). Isi DOCS_SITE_URL saat build
// agar canonical dan sitemap memakai domain yang benar.
export default defineConfig({
	site: process.env.DOCS_SITE_URL || undefined,
	markdown: { processor: unified({ remarkPlugins: [remarkMermaid, remarkStatusBadges] }) },
	integrations: [
		starlight({
			title: 'Dokumentasi PK IMM Kaizen',
			description:
				'Pusat panduan resmi website PK IMM Kaizen: panduan pengunjung, arsitektur, database, API, keamanan, dan operasional.',
			logo: { src: './src/assets/logo.png', alt: 'Logo PK IMM Kaizen' },
			favicon: '/favicon.png',
			defaultLocale: 'root',
			locales: { root: { label: 'Bahasa Indonesia', lang: 'id' } },
			social: [{ icon: 'github', label: 'GitHub', href: REPO }],
			editLink: { baseUrl: `${REPO}/edit/main/` },
			lastUpdated: true,
			credits: false,
			tableOfContents: { minHeadingLevel: 2, maxHeadingLevel: 3 },
			customCss: [
				'@fontsource-variable/inter',
				'@fontsource-variable/montserrat',
				'./src/styles/kaizen.css',
			],
			components: {
				PageTitle: './src/components/PageTitle.astro',
				Footer: './src/components/Footer.astro',
			},
			plugins: [starlightImageZoom(), starlightLinksValidator({ errorOnLocalLinks: true })],
			sidebar: [
				{ label: 'Mulai', items: ['overview', 'getting-started'] },
				{ label: 'Panduan Pengguna', items: ['user-guide'] },
				{
					label: 'Produk',
					items: [
						{ label: 'Fitur', items: [{ label: 'Ringkasan fitur', slug: 'features' }, 'features/public', 'features/dashboard'] },
						'design-system',
						'seo',
					],
				},
				{ label: 'Teknis', items: ['architecture', 'database', 'api', 'security'] },
				{ label: 'Operasional', items: ['development', 'deployment', 'maintenance'] },
				{ label: 'Tata Kelola', items: ['decisions', 'verification', 'changelog', 'contributing'] },
			],
		}),
	],
});
