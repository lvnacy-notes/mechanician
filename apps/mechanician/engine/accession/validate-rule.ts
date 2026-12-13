/** @file Validates the rule list a class declares for Accession. */

import type { AccessionRule } from '@lvnacy/mechanician-pact';

import { isRecord } from '../frontmatter/read-frontmatter';

/**
 * Validates the value a class's `accessionRules()` returned. Throws a descriptive error when it is not a list of rules.
 * @param rules The returned value.
 * @param owner The class name used in error messages.
 * @returns The rules.
 */
export function assertAccessionRules(rules: unknown, owner: string): AccessionRule[] {
	if (!Array.isArray(rules)) {
		throw new Error(`${ owner }: accessionRules() must return a list.`);
	}
	rules.forEach((rule, index) => assertRule(rule, `${ owner }: Accession rule ${ index + 1 }`));
	return rules as AccessionRule[];
}

/**
 * Throws a descriptive error unless the value has the shape of an Accession rule.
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
	if (typeof rule.strict !== 'boolean') {
		throw new Error(`${ label }: "strict" must be true or false.`);
	}
}

/**
 * Returns whether a value is a list of non-empty strings.
 * @param value The value.
 * @returns Whether it is a list of non-empty strings.
 */
function isStringList(value: unknown): value is string[] {
	return Array.isArray(value) && value.every((item) => typeof item === 'string' && item !== '');
}
