/**
 * @file Validates a value satisfying the static side of the class contract.
 */
import type { ClassStatic } from '@lvnacy/mechanician-pact';
import {
	assertAccessionRules,
	assertRuleFields,
	isStringList
} from '../accession/validate-rule';
import { layoutNamesOf, member } from '../pipeline/class-static';
import type { CreatableClass } from '../../types';

/**
 * Throws a descriptive error unless the value satisfies the static side of the
 * class contract: a non-empty `classValue`, a `categoryOptions()` returning
 * `null` or a list of category groups, a valid `fieldLayout()`, a
 * `resolveFolder()`, and, when present, an `accessionRules()`
 * returning valid rules.
 * @param value The value.
 */
export function assertClassStatic(value: unknown): asserts value is ClassStatic {
	if (typeof value !== 'function') {
		throw new Error('Only a class can be registered.');
	}

	const owner = value.name === '' ? 'The class' : value.name;

	const classValue = member(value, 'classValue');
	if (typeof classValue !== 'string' || classValue === '') {
		throw new Error(`${ owner }: needs a non-empty static classValue.`);
	}

	const categoryOptions = member(value, 'categoryOptions');
	if (typeof categoryOptions !== 'function') {
		throw new Error(`${ owner }: needs a static categoryOptions().`);
	}

	const categories: unknown = Reflect.apply(
		categoryOptions,
		value,
		[]
	);
	if (categories !== null && !(Array.isArray(categories) && categories.every(isCategoryGroup))) {
		throw new Error(`${ owner }: categoryOptions() must return null or a list of groups.`);
	}

	if (typeof member(value, 'fieldLayout') !== 'function') {
		throw new Error(`${ owner }: needs a static fieldLayout().`);
	}

	const keys = layoutNamesOf(value as unknown as CreatableClass, owner);

	if (typeof member(value, 'resolveFolder') !== 'function') {
		throw new Error(`${ owner }: needs a static resolveFolder().`);
	}

	const accessionRules = member(value, 'accessionRules');
	if (accessionRules === undefined) {
		return;
	}
	if (typeof accessionRules !== 'function') {
		throw new Error(`${ owner }: accessionRules must be a function.`);
	}
	
	const rules = assertAccessionRules(Reflect.apply(
		accessionRules,
		value,
		[]
	), owner);
	assertRuleFields(
		rules,
		keys,
		owner
	);
}

/**
 * Tells whether a value is a well-formed category group.
 * @param value The value.
 * @returns Whether it is a group.
 */
function isCategoryGroup(value: unknown): boolean {
	if (typeof value !== 'object' || value === null) {
		return false;
	}
	const {
		values,
		pickOne,
		requires
	} = value as Record<string, unknown>;

	return isStringList(values)
		&& (pickOne === undefined || typeof pickOne === 'boolean')
		&& (requires === undefined || typeof requires === 'string');
}
