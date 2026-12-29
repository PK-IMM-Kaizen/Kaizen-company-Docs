import test from 'node:test';
import assert from 'node:assert/strict';
import { remarkStatusBadges } from '../src/plugins/remark-status-badges.mjs';
import { remarkMermaid } from '../src/plugins/remark-mermaid.mjs';
import { remarkBaseLinks, withBase } from '../src/plugins/remark-base-links.mjs';

const strong = (value) => ({ type: 'strong', children: [{ type: 'text', value }] });
const badgeOf = (value) => {
	const node = strong(value);
	remarkStatusBadges()({ type: 'root', children: [{ type: 'paragraph', children: [node] }] });
	return node.data?.hProperties?.className?.[1];
};

test('label status menjadi badge yang tepat', () => {
	assert.equal(badgeOf('Terkonfirmasi'), 'kz-status--confirmed');
	assert.equal(badgeOf('Terkonfirmasi.'), 'kz-status--confirmed');
	assert.equal(badgeOf('Terkonfirmasi tidak dipakai:'), 'kz-status--confirmed');
	assert.equal(badgeOf('Perlu keputusan:'), 'kz-status--decision');
	assert.equal(badgeOf('NOT VERIFIED'), 'kz-status--unverified');
	assert.equal(badgeOf('VERIFIED'), 'kz-status--confirmed');
	assert.equal(badgeOf('VERIFIED: Free'), 'kz-status--confirmed');
	assert.equal(badgeOf('NOT CONFIGURED'), 'kz-status--missing');
	assert.equal(badgeOf('BLOCKED'), 'kz-status--blocked');
	assert.equal(badgeOf('PENDING DECISION'), 'kz-status--decision');
});

test('teks tebal biasa tidak menjadi badge', () => {
	assert.equal(badgeOf('Verifikasi'), undefined);
	assert.equal(badgeOf('Terkonfirmasinya'), undefined);
	assert.equal(badgeOf('Data pribadi'), undefined);
});

test('blok mermaid menjadi figure dengan sumber ter-escape dan judul', () => {
	const tree = { type: 'root', children: [{ type: 'code', lang: 'mermaid', meta: 'title="ERD <x>"', value: 'A-->B & "C"' }] };
	remarkMermaid()(tree);
	const html = tree.children[0];
	assert.equal(html.type, 'html');
	assert.match(html.value, /data-title="ERD &lt;x&gt;"/);
	assert.match(html.value, /A--&gt;B &amp; &quot;C&quot;/);
});

test('blok kode lain tidak diubah', () => {
	const code = { type: 'code', lang: 'sql', value: 'select 1' };
	remarkMermaid()({ type: 'root', children: [code] });
	assert.equal(code.type, 'code');
});

test('base path ditambahkan hanya ke tautan internal absolut', () => {
	const b = '/Kaizen-company-Docs/';
	assert.equal(withBase(b, '/database/'), '/Kaizen-company-Docs/database/');
	assert.equal(withBase(b, '/'), '/Kaizen-company-Docs/');
	assert.equal(withBase(b, '/Kaizen-company-Docs/api/'), '/Kaizen-company-Docs/api/');
	assert.equal(withBase(b, '//cdn.example.com/x'), '//cdn.example.com/x');
	assert.equal(withBase(b, 'https://github.com/'), 'https://github.com/');
	assert.equal(withBase(b, '#anchor'), '#anchor');
	assert.equal(withBase('/', '/database/'), '/database/');
});

test('remarkBaseLinks memproses link Markdown dan href komponen MDX', () => {
	const link = { type: 'link', url: '/api/' };
	const jsx = { type: 'mdxJsxFlowElement', attributes: [{ name: 'href', value: '/seo/' }, { name: 'title', value: '/x/' }] };
	remarkBaseLinks({ base: '/d' })({ type: 'root', children: [{ type: 'paragraph', children: [link] }, jsx] });
	assert.equal(link.url, '/d/api/');
	assert.equal(jsx.attributes[0].value, '/d/seo/');
	assert.equal(jsx.attributes[1].value, '/x/');
});
