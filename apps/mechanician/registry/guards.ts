/** @file Validates that a value satisfies the static side of the class contract. */
import type { AccessionRule, ClassStatic } from '@lvnacy/mechanician-pact';
import {
	assertOneCardinalityPerField,
	assertRelease,
	assertRuleFields,
} from '../engine/accession/validate-rule';

/**
 * Throws a descriptive error unless the value satisfies the static side of the class contract: a non-empty `classValue`, a `categoryOptions()` returning `null` or a list of strings, a valid `fieldLayout()`, a `resolveFolder()`, and, when present, an `accessionRules()` returning valid rules.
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
	if (categories !== null && !isStringList(categories)) {
		throw new Error(`${ owner }: categoryOptions() must return null or a list of strings.`);
	}

	const fieldLayout = member(value, 'fieldLayout');
	if (typeof fieldLayout !== 'function') {
		throw new Error(`${ owner }: needs a static fieldLayout().`);
	}
	const keys = assertLayout(Reflect.apply(
		fieldLayout,
		value,
		[]
	), owner);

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
	const rules: unknown = Reflect.apply(
		accessionRules,
		value,
		[]
	);
	if (!Array.isArray(rules)) {
		throw new Error(`${ owner }: accessionRules() must return a list.`);
	}
	rules.forEach((rule, index) => assertRule(rule, `${ owner }: Accession rule ${ index + 1 }`));
	assertOneCardinalityPerField(rules as AccessionRule[], owner);
	assertRuleFields(
		rules as AccessionRule[],
		keys,
		owner
	);
}

/**
 * Throws unless the layout is a list of `{ key: string }` entries with no repeated key.
 * @param layout The value `fieldLayout()` returned.
 * @param owner The class name used in error messages.
 * @returns The layout keys.
 */
function assertLayout(layout: unknown, owner: string): string[] {
	if (!Array.isArray(layout)) {
		throw new Error(`${ owner }: fieldLayout() must return a list.`);
	}

	const entries: unknown[] = layout;
	const keys = new Set<string>();
	for (const entry of entries) {
		const key: unknown = typeof entry === 'object' && entry !== null ? member(entry, 'key') : undefined;
		if (typeof key !== 'string' || key === '') {
			throw new Error(`${ owner }: every fieldLayout() entry must be { key: string }.`);
		}
		if (keys.has(key)) {
			throw new Error(`${ owner }: fieldLayout() lists "${ key }" more than once.`);
		}
		keys.add(key);
	}

	return [...keys];
}

/**
 * Throws unless the value has the shape of an Accession rule.
 * @param rule The value.
 * @param label The text used in error messages.
 */
function assertRule(rule: unknown, label: string): void {
	if (!isRecord(rule)) {
		throw new Error(`${ label } must be an object.`);
	}
	if (!isStringList(rule.from)) {
		throw new Error(`${ label }: "from" must be a list of field names.`);
	}
	if (rule.through !== undefined && (typeof rule.through !== 'string' || rule.through === '')) {
		throw new Error(`${ label }: "through" must be a field name when present.`);
	}
	if (typeof rule.targetField !== 'string' || rule.targetField === '') {
		throw new Error(`${ label }: "targetField" must be a field name.`);
	}
	if (!isStringList(rule.targetClass) || rule.targetClass.length === 0) {
		throw new Error(`${ label }: "targetClass" must be a non-empty list of class values.`);
	}
	const { values } = rule;
	if (values !== 'self' && !(isRecord(values) && isStringList(values.fields))) {
		throw new Error(`${ label }: "values" must be 'self' or { fields: string[] }.`);
	}
	if (rule.cardinality !== 'one' && rule.cardinality !== 'many') {
		throw new Error(`${ label }: "cardinality" must be 'one' or 'many'.`);
	}
	assertRelease(rule, label);
	if (typeof rule.strict !== 'boolean') {
		throw new Error(`${ label }: "strict" must be true or false.`);
	}
}

/**
 * Returns whether a value is a plain object.
 * @param value The value.
 * @returns Whether it is a plain object.
 */
function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Returns whether a value is a list of non-empty strings.
 * @param value The value.
 * @returns Whether it is a list of non-empty strings.
 */
function isStringList(value: unknown): value is string[] {
	return Array.isArray(value) && value.every((item) => typeof item === 'string' && item !== '');
}

/**
 * Reads one member of an object.
 * @param value The object.
 * @param key The member name.
 * @returns The member.
 */
function member(value: object, key: string): unknown {
	return Reflect.get(value, key);
}
