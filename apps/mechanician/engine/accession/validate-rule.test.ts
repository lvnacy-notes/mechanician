/** @file Tests the validation of Accession rule lists. */
import {
	describe,
	expect,
	it
} from 'vitest';
import {
	assertAccessionRules,
	assertRelease,
	assertRuleFields
} from './validate-rule';
import { buildRule } from '../../test/fakes';

describe('assertAccessionRules', () => {
	it('returns a valid list', () => {
		const rules = [buildRule({ through: 'owner' })];

		const result = assertAccessionRules(rules, 'Scene');

		expect(result).toBe(rules);
	});

	it.each([
		[
			'a value that is not a list',
			'nope',
			'must return a list'
		],
		[
			'a rule that is not an object',
			['nope'],
			'must be an object'
		],
		[
			'a missing id',
			[{ ...buildRule(), id: '' }],
			'non-empty "id"'
		],
		[
			'a bad from',
			[{ ...buildRule(), from: [''] }],
			'"from"'
		],
		[
			'an empty through',
			[{ ...buildRule(), through: '' }],
			'"through"'
		],
		[
			'an empty targetField',
			[{ ...buildRule(), targetField: '' }],
			'"targetField"'
		],
		[
			'an empty targetClass',
			[{ ...buildRule(), targetClass: [] }],
			'"targetClass"'
		],
		[
			'bad values',
			[{ ...buildRule(), values: 'all' }],
			'"values"'
		],
		[
			'a missing cardinality',
			[{ ...buildRule(), cardinality: undefined }],
			'"cardinality"'
		],
		[
			'a missing strict',
			[{ ...buildRule(), strict: undefined }],
			'"strict"'
		],
		[
			'a repeated id',
			[buildRule(), buildRule()],
			'declared more than once'
		],
		[
			'one field with both cardinalities',
			[buildRule(), buildRule({ cardinality: 'one', id: 'second' })],
			'both cardinalities'
		]
	])('rejects %s', (
		_case,
		rules,
		message
	) => {
		expect(() => assertAccessionRules(rules, 'Scene')).toThrow(message);
	});
});

describe('assertRelease', () => {
	const onConflict = { recordIn: 'former', releaseFrom: 'possessions' };

	it('accepts a single-link rule naming its fields', () => {
		const rule = { cardinality: 'one', onConflict };

		expect(() => assertRelease(rule, 'Rule')).not.toThrow();
	});

	it.each([
		[
			'a list rule',
			{ cardinality: 'many', onConflict },
			'needs cardinality'
		],
		[
			'a missing releaseFrom',
			{ cardinality: 'one', onConflict: {} },
			'releaseFrom'
		],
		[
			'a recordIn that is the target field',
			{
				cardinality: 'one',
				onConflict,
				targetField: 'former'
			},
			'recordIn'
		]
	])('rejects onConflict on %s', (
		_case,
		rule,
		message
	) => {
		expect(() => assertRelease(rule, 'Rule')).toThrow(message);
	});
});

describe('assertRuleFields', () => {
	it.each([
		['from', buildRule({ from: ['missing'] })],
		['values', buildRule({ values: { fields: ['missing'] } })]
	])('rejects a %s field the class does not have', (_case, rule) => {
		expect(() => assertRuleFields(
			[rule],
			['link'],
			'Scene'
		)).toThrow('reads "missing"');
	});
});