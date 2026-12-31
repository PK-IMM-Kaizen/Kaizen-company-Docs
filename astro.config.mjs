// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import { unified } from '@astrojs/markdown-remark';
import starlightImageZoom from 'starlight-image-zoom';
import starlightLinksValidator from 'starlight-links-validator';
import { remarkMermaid } from './src/plugins/remark-mermaid.mjs';
import { remarkStatusBadges } from './src/plugins/remark-status-badges.mjs';
import { remarkBaseLinks } from './src/plugins/remark-base-links.mjs';

const REPO = 'https://github.com/PK-IMM-Kaizen/Kaizen-company-Docs';

// DOCS_SITE_URL: asal URL publik (canonical, sitemap). DOCS_BASE: sub-path bila portal tidak
// dilayani di root domain, mis. /Kaizen-company-Docs di GitHub Pages. Keduanya bukan rahasia.
const base = process.env.DOCS_BASE || '/';

export default defineConfig({
	site: process.env.DOCS_SITE_URL || undefined,
	base,
	trailingSlash: 'always',
	markdown: {
		processor: unified({ remarkPlugins: [remarkMermaid, remarkStatusBadges, [remarkBaseLinks, { base }]] }),
	},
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
			routeMiddleware: './src/routeData.ts',
			components: {
				Head: './src/components/Head.astro',
				SocialIcons: './src/components/SocialIcons.astro',
				PageTitle: './src/components/PageTitle.astro',
				Footer: './src/components/Footer.astro',
			},
			plugins: [starlightImageZoom(), starlightLinksValidator({ errorOnLocalLinks: true })],
			sidebar: [
				{ label: 'Mulai', items: ['overview', 'getting-started'] },
				{ label: 'Panduan Pengguna', items: ['user-guide', 'admin-guide'] },
				{
					label: 'Produk',
					items: [
						{ label: 'Fitur', items: [{ label: 'Ringkasan fitur', slug: 'features' }, 'features/public', 'features/dashboard'] },
						'design-system',
						'seo',
					],
				},
				{
					label: 'Teknis',
					items: ['architecture', { label: 'Database', items: [{ label: 'Ringkasan database', slug: 'database' }, 'database/erd'] }, 'api', 'security'],
				},
				{ label: 'Operasional', items: ['development', 'deployment', 'maintenance', 'backup-recovery'] },
				{ label: 'Tata Kelola', items: ['decisions', 'verification', 'changelog', 'contributing', 'writing-guide'] },
				{
					label: 'E-Voting',
					items: [
						{ label: 'Gambaran', slug: 'evoting' },
						{
							label: 'Panduan',
							items: [
								{ label: 'Pemilih dan publik', slug: 'evoting/user-guide' },
								{ label: 'Panitia', slug: 'evoting/admin-guide' },
							],
						},
						{ label: 'Fitur dan aturan bisnis', slug: 'evoting/features' },
						{
							label: 'Teknis',
							items: [
								{ label: 'Arsitektur', slug: 'evoting/architecture' },
								{ label: 'Database', slug: 'evoting/database' },
								{ label: 'API dan Server Action', slug: 'evoting/api' },
								{ label: 'Keamanan dan integritas', slug: 'evoting/security' },
							],
						},
						{
							label: 'Operasional',
							items: [
								{ label: 'Pengembangan', slug: 'evoting/development' },
								{ label: 'Deployment', slug: 'evoting/deployment' },
								{ label: 'Pemeliharaan', slug: 'evoting/maintenance' },
							],
						},
						{ label: 'Keputusan dan riwayat', slug: 'evoting/decisions' },
					],
				},
			],
		}),
	],
});
