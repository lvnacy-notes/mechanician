/** @file Tests the layout and body of `Image`. */
import {
	describe,
	expect,
	it
} from 'vitest';
import { Image } from './Image';
import { buildApp } from '../../../test/fakes';

describe('Image', () => {
	it('places its keys before context', () => {
		const keys = Image.fieldLayout().map((entry) => 'key' in entry ? entry.key : entry.slot);

		expect(keys).toEqual([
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
		const app = buildApp();
		const withPath = new Image(app, { filename: 'a', imageVaultPath: 'img/a.png' });
		const withoutPath = new Image(app, { filename: 'b' });

		const bodies = [withPath.getBody(), withoutPath.getBody()];

		expect(bodies).toEqual(['![[img/a.png]]', '']);
	});
});