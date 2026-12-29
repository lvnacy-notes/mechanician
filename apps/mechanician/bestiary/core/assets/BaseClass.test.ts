/** @file Tests the static helpers of `BaseClass`. */
import {
	afterEach,
	describe,
	expect,
	it,
	vi
} from 'vitest';
import { BaseClass } from './BaseClass';
import { rememberFrontmatter } from '../../../engine';
import { buildApp, fileOf } from '../../../test/fakes';

describe('BaseClass.findIdentityAffiliation', () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	it.each([
		[
			'the first match in a list',
			['era.old', 'world.one'],
			'world.one'
		],
		[
			'a match held as text',
			'world.solo',
			'world.solo'
		],
		[
			'nothing without a match',
			['era.old'],
			undefined
		],
		[
			'nothing without affiliations',
			null,
			undefined
		]
	])('returns %s', (
		_case,
		affiliations,
		expected
	) => {
		const app = buildApp({ Old: { affiliations } });

		const result = BaseClass.findIdentityAffiliation(
			app,
			{ file: fileOf(app, 'Old'), prefixes: ['world.'] }
		);

		expect(result).toBe(expected);
	});

	it('reads a note Obsidian has not indexed yet', () => {
		const app = buildApp({ Old: {} });
		const file = fileOf(app, 'Old');
		vi.spyOn(app.metadataCache, 'getFileCache').mockReturnValue(null);
		rememberFrontmatter(file, { affiliations: ['world.new'] });

		const result = BaseClass.findIdentityAffiliation(app, { file, prefixes: ['world.'] });

		expect(result).toBe('world.new');
	});
});