/** @file Tests validating the static side of a class. */
import {
	describe,
	expect,
	it
} from 'vitest';
import { assertClassStatic } from './guards';
import { buildClass, buildRule } from '../../test/fakes';

describe('assertClassStatic', () => {
	it.each([
		['the whole contract', {}],
		['a category list', { categoryOptions: () => [{ values: ['a'] }] }],
		['no accessionRules', { accessionRules: undefined }]
	])('accepts a class with %s', (_case, statics) => {
		const cls = buildClass(statics);

		expect(() => assertClassStatic(cls)).not.toThrow();
	});

	it('rejects a value that is not a class', () => {
		expect(() => assertClassStatic({})).toThrow('Only a class');
	});

	it.each([
		[
			'no classValue',
			{ classValue: '' },
			'classValue'
		],
		[
			'no categoryOptions',
			{ categoryOptions: undefined },
			'categoryOptions'
		],
		[
			'bad categories',
			{ categoryOptions: () => [1] },
			'null or a list'
		],
		[
			'no fieldLayout',
			{ fieldLayout: undefined },
			'fieldLayout'
		],
		[
			'no resolveFolder',
			{ resolveFolder: undefined },
			'resolveFolder'
		],
		[
			'accessionRules that is not a function',
			{ accessionRules: [] },
			'must be a function'
		],
		[
			'a rule reading a missing field',
			{ accessionRules: () => [buildRule({ from: ['other'] })] },
			'reads "other"'
		]
	])('rejects a class with %s', (
		_case,
		statics,
		message
	) => {
		const cls = buildClass(statics);

		expect(() => assertClassStatic(cls)).toThrow(message);
	});
});