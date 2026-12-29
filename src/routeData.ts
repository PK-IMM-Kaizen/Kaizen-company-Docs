// Tautan tombol hero di frontmatter ditulis absolut (`/getting-started/`). Starlight tidak
// menambahkan base path ke tautan itu, jadi middleware ini menambahkannya.
import { defineRouteMiddleware } from '@astrojs/starlight/route-data';
import { withBase } from './plugins/remark-base-links.mjs';

export const onRequest = defineRouteMiddleware((context) => {
	const hero = context.locals.starlightRoute.entry.data.hero;
	if (!hero?.actions) return;
	for (const action of hero.actions) action.link = withBase(import.meta.env.BASE_URL, action.link);
});
