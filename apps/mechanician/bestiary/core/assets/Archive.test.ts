/** @file Tests the tags and body of `Archive`. */
import type { App } from 'obsidian';
import {
	describe,
	expect,
	it
} from 'vitest';
import { Archive } from './Archive';

const app = {} as App;

describe('Archive', () => {
	it('merges the module tag into tags without duplicates', () => {
		const archive = new Archive(app, {
			filename: 'a',
			moduleTag: 'story',
			tags: ['story', 'draft']
		});

		expect(archive.fieldValue('tags')).toEqual(['story', 'draft']);
	});

	it('writes a body for an overview only', () => {
		const overview = new Archive(app, {
			category: ['overview'],
			filename: 'a'
		});
		const other = new Archive(app, { filename: 'b' });

		expect(overview.getBody()).toContain('# changelog');
		expect(other.getBody()).toBe('');
	});
});