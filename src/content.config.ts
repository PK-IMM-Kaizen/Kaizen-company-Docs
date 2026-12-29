import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';

export const collections = {
	docs: defineCollection({
		loader: docsLoader(),
		schema: docsSchema({
			// related: id halaman lain (mis. "database") yang ditampilkan di bawah halaman.
			extend: z.object({ related: z.array(z.string()).optional() }),
		}),
	}),
};
