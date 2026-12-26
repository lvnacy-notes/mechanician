/** @file Tests the tags and body of `Archive`. */
import {
	describe,
	expect,
	it
} from 'vitest';
import { Archive } from './Archive';
import { buildApp } from '../../../test/fakes';

const app = buildApp();

describe('Archive', () => {
	it('merges the module tag into tags without duplicates', () => {
		const archive = new Archive(app, {
			filename: 'a',
			moduleTag: 'story',
			tags: ['story', 'draft']
		});

		const tags = archive.fieldValue('tags');

		expect(tags).toEqual(['story', 'draft']);
	});

	it('writes a body for an overview only', () => {
		const overview = new Archive(app, { category: ['overview'], filename: 'a' });
		const other = new Archive(app, { filename: 'b' });

		const bodies = [overview.getBody(), other.getBody()];

		expect(bodies[0]).toContain('# changelog');
		expect(bodies[1]).toBe('');
	});
});