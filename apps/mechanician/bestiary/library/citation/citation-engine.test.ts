/** @file Tests citation computation against a vault. */
import {
	describe,
	expect,
	it
} from 'vitest';

import { computeCitation } from './citation-engine';
import { buildApp } from '../../../test/fakes';

const NOTES = {
	'lib/Library': { 'citation-style': 'mla', class: 'library' },
	'lib/authors/Doe': { 'first-name': 'Jane', 'last-name': 'Doe' },
	'lib/collections/Issue': {
		issue: 2,
		periodical: '[[Weird Tales]]',
		volume: '3'
	},
	'lib/collections/Weird Tales': { class: 'periodical' }
};

describe('computeCitation', () => {
	it('cites an article with its collection\'s periodical data', () => {
		const citation = computeCitation({
			app: buildApp(NOTES),
			classValue: 'article',
			fields: {
				authors: ['[[Doe]]'],
				collections: ['[[Issue]]'],
				title: 'Title',
				year: '1925'
			},
			folder: 'lib/collections',
			path: 'lib/collections/New.md'
		});

		expect(citation).toBe('Doe, Jane. "Title." *Weird Tales*, vol. 3, no. 2, 1925.');
	});

	it('throws on a contributor link that names no note', () => {
		expect(() => computeCitation({
			app: buildApp(NOTES),
			classValue: 'essay',
			fields: {
				authors: ['[[Nobody]]'],
				title: 'Title',
				year: '1925'
			},
			folder: 'lib/collections',
			path: 'lib/collections/New.md'
		})).toThrow('Cannot resolve');
	});
});
