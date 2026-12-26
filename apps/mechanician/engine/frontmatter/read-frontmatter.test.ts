/** @file Tests reading frontmatter and narrowing its values. */
import {
	afterEach,
	describe,
	expect,
	it,
	vi
} from 'vitest';
import {
	readFrontmatter,
	rememberFrontmatter,
	toLinkList
} from './read-frontmatter';
import { buildApp, fileOf } from '../../test/fakes';

describe('readFrontmatter', () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	it('prefers the cache over the remembered fields', () => {
		const app = buildApp({ Old: { class: 'cached' } });
		const file = fileOf(app, 'Old');
		rememberFrontmatter(file, { class: 'written' });

		const result = readFrontmatter(app, file);

		expect(result.class).toBe('cached');
	});

	it.each([
		[
			'the remembered fields',
			{ class: 'written' },
			{ class: 'written' }
		],
		[
			'an empty object',
			undefined,
			{}
		]
	])('returns %s for a note not yet indexed', (
		_case,
		fields,
		expected
	) => {
		const app = buildApp({ Old: {} });
		const file = fileOf(app, 'Old');
		vi.spyOn(app.metadataCache, 'getFileCache').mockReturnValue(null);
		if (fields) {
			rememberFrontmatter(file, fields);
		}

		const result = readFrontmatter(app, file);

		expect(result).toEqual(expected);
	});
});

describe('toLinkList', () => {
	it.each([
		[
			'wraps text',
			'[[A]]',
			['[[A]]']
		],
		[
			'ignores blank text',
			' ',
			[]
		],
		[
			'keeps only the text in a list',
			[
				'[[A]]',
				'',
				3
			],
			['[[A]]']
		],
		[
			'ignores any other value',
			3,
			[]
		]
	])('%s', (
		_case,
		value,
		expected
	) => {
		const result = toLinkList(value);

		expect(result).toEqual(expected);
	});
});