/** @file Tests reading the static side of a note's class. */
import {
	describe,
	expect,
	it
} from 'vitest';
import { layoutKeysOf, staticSideOf } from './class-static';
import { buildNote } from '../../test/fakes';
import type { CreatableClass } from '../../types';

describe('layoutKeysOf', () => {
	it.each([
		[
			'a layout that is not a list',
			'nope',
			'must return a list'
		],
		[
			'an entry without a key',
			[{}],
			'must be { key: string }'
		],
		[
			'a repeated key',
			[{ key: 'a' }, { key: 'a' }],
			'more than once'
		]
	])('rejects %s', (
		_case,
		layout,
		message
	) => {
		const cls = { fieldLayout: () => layout } as unknown as CreatableClass;

		expect(() => layoutKeysOf(cls, 'Scene')).toThrow(message);
	});
});

describe('staticSideOf', () => {
	it('returns the class of a creatable note', () => {
		const note = buildNote();

		const result = staticSideOf(note);

		expect(result).toBe(note.constructor);
	});

	it.each([
		['no classValue', { classValue: '' }],
		['no fieldLayout', { fieldLayout: undefined }],
		['accessionRules that is not a function', { accessionRules: [] }]
	])('rejects a class with %s', (_case, statics) => {
		const note = buildNote();
		Object.assign(note.constructor, statics);

		expect(() => staticSideOf(note)).toThrow('cannot be created');
	});
});