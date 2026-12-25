/** @file Tests class registration and static-side validation. */

import {
	describe,
	expect,
	it,
} from 'vitest';

import { ClassRegistry } from './ClassRegistry';

import type {
	AccessionRule,
	ClassStatic
} from '@lvnacy/mechanician-pact';

/** A valid rule reading the `link` field. */
const rule: AccessionRule = {
	cardinality: 'many',
	from: ['link'],
	id: 'link',
	strict: false,
	targetClass: ['scene'],
	targetField: 'related',
	values: 'self',
};

/**
 * Builds a class satisfying the static contract.
 * @param rules The class's Accession rules.
 */
function classWith(rules: unknown[]): ClassStatic {
	return class Sample {
		static classValue = 'sample';
		static categoryOptions = () => null;
		static fieldLayout = () => [{ key: 'link' }];
		static resolveFolder = () => Promise.resolve('');
		static accessionRules = () => rules;
	} as unknown as ClassStatic;
}

describe('ClassRegistry', () => {
	it('claims a declared class value once', () => {
		const registry = new ClassRegistry();

		registry.register(classWith([rule]));

		expect(registry.list()).toEqual(['sample']);
		expect(() => registry.register(classWith([]))).toThrow('already claimed');
	});

	it('claims nothing for a subclass that keeps its parent value', () => {
		const registry = new ClassRegistry();
		const parent = classWith([]);
		registry.register(parent);
		const Parent = parent as unknown as new () => object;

		registry.register(class Child extends Parent {} as unknown as ClassStatic);

		expect(registry.list()).toEqual(['sample']);
	});

	it.each([
		[
			[{
				...rule,
				id: ''
			}],
			'needs a non-empty "id"'
		],
		[
			[
				rule,
				rule
			],
			'declared more than once'
		],
		[
			[{
				...rule,
				from: ['missing']
			}],
			'does not have'
		],
	])('rejects the rules %j', (rules, message) => {
		expect(() => new ClassRegistry().register(classWith(rules))).toThrow(message);
	});
});
