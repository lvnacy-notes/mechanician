/** @file Tests the layout and body of `Image`. */
import type { App } from 'obsidian';
import {
	describe,
	expect,
	it
} from 'vitest';
import { Image } from './Image';

describe('Image', () => {
	it('places its keys before context', () => {
		expect(Image.fieldLayout().map((entry) => entry.key)).toEqual([
			'class',
			'category',
			'affiliations',
			'created',
			'modified',
			'source',
			'attribution',
			'license',
			'alt-text',
			'caption',
			'context',
			'tags'
		]);
	});

	it('embeds the image only when it has a path', () => {
		const app = {} as App;
		const withPath = new Image(app, {
			filename: 'a',
			imageVaultPath: 'img/a.png'
		});

		expect(withPath.getBody()).toBe('![[img/a.png]]');
		expect(new Image(app, { filename: 'b' }).getBody()).toBe('');
	});
});