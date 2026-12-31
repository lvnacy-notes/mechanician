/** @file Tests the rendered output of each citation style. */
import {
	describe,
	expect,
	it
} from 'vitest';

import * as apa from './apa';
import * as chicago from './chicago';
import * as mla from './mla';
import type { CitationFields } from '@lvnacy/mechanician-pact';

const FIELDS: CitationFields = {
	authors: [
		{
			first: 'Jane Mary',
			last: 'Doe',
			prefix: 'Dr.',
			suffix: ''
		},
		{
			first: 'John',
			last: 'Roe',
			prefix: '',
			suffix: 'Jr.'
		}
	],
	collections: ['Book'],
	pageRange: '1--9',
	publisher: 'Press',
	title: 'Title',
	year: '1999'
};

const ANONYMOUS: CitationFields = { title: 'Title', year: '' };

describe('citation styles', () => {
	it.each([
		[
			'APA',
			apa.formatEssay,
			'Doe, J. M., & Roe, J., Jr. (1999). Title. In *Book* (pp. 1–9). Press.'
		],
		[
			'MLA',
			mla.formatEssay,
			'Doe, Jane Mary, and John Roe, Jr. "Title." *Book*, Press, 1999, pp. 1–9.'
		],
		[
			'Chicago',
			chicago.formatEssay,
			'Doe, Jane Mary, and John Roe, Jr. 1999. "Title." In *Book*, 1–9. Press.'
		]
	])('renders a work within a collection in %s', (
		_style,
		format,
		expected
	) => {
		expect(format(FIELDS)).toBe(expected);
	});

	it.each([
		[
			'APA',
			apa.formatMonograph,
			'*Title*. (n.d.).'
		],
		[
			'MLA',
			mla.formatMonograph,
			'*Title*.'
		],
		[
			'Chicago',
			chicago.formatMonograph,
			'*Title*. n.d.'
		]
	])('leads with the title of an unsigned, undated book in %s', (
		_style,
		format,
		expected
	) => {
		expect(format(ANONYMOUS)).toBe(expected);
	});

	it.each([
		apa.formatCollection,
		chicago.formatCollection,
		mla.formatCollection
	])('renders nothing for a periodical issue', (format) => {
		expect(format({ ...FIELDS, periodical: 'Weird Tales' })).toBe('');
	});

	it.each([
		[
			'APA',
			apa.formatCollection,
			'Itor, E. (Ed.). (1999). *Title*.'
		],
		[
			'MLA',
			mla.formatCollection,
			'Itor, Ed, editor. *Title*. 1999.'
		],
		[
			'Chicago',
			chicago.formatCollection,
			'Itor, Ed, ed. 1999. *Title*.'
		]
	])('puts the editor of an edited volume first in %s', (
		_style,
		format,
		expected
	) => {
		expect(format({
			editors: [
				{
					first: 'Ed',
					last: 'Itor',
					prefix: '',
					suffix: ''
				}
			],
			title: 'Title',
			year: '1999'
		})).toBe(expected);
	});
});
