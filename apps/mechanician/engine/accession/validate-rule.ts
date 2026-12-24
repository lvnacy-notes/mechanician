/** @file Validates the rule list a class declares for Accession. */
import type { AccessionRule } from '@lvnacy/mechanician-pact';
import { isRecord } from '../frontmatter/read-frontmatter';

/**
 * Validates the value a class's `accessionRules()` returned.
 * Throws a descriptive error when it is not a list of rules, an `id` repeats,
 * or a `targetField` has both cardinalities.
 * @param rules The returned value.
 * @param owner The class name used in error messages.
 * @returns The rules.
 */
export function assertAccessionRules(
	rules: unknown,
	owner: string
): AccessionRule[] {
	if (!Array.isArray(rules)) {
		throw new Error(`${ owner }: accessionRules() must return a list.`);
	}
	const ids = new Set<string>();
	rules.forEach((rule, index) => {
		const id = assertRule(
			rule,
			owner,
			index + 1
		);
		if (ids.has(id)) {
			throw new Error(`${ owner }: Accession rule "${ id }" is declared more than once.`);
		}
		ids.add(id);
	});
	const checked = rules as AccessionRule[];
	assertOneCardinalityPerField(
		checked,
		owner
	);
	return checked;
}

/**
 * Throws when a rule list declares one `targetField` with both cardinalities.
 * @param rules The rules.
 * @param owner The class name used in the error message.
 */
export function assertOneCardinalityPerField(
	rules: AccessionRule[],
	owner: string
): void {
	const declared = new Map<string, AccessionRule['cardinality']>();

	for (const {
		cardinality,
		targetField
	} of rules) {
		if ((declared.get(targetField) ?? cardinality) !== cardinality) {
			throw new Error(`${ owner }: "${ targetField }" is declared with both cardinalities.`);
		}
		declared.set(
			targetField,
			cardinality
		);
	}
}

/**
 * Throws unless a rule's `onConflict` is absent,
 * or belongs to a `'one'` rule and names its fields.
 * @param rule The rule.
 * @param label The text used in error messages.
 */
export function assertRelease(
	rule: Record<string, unknown>,
	label: string
): void {
	const { onConflict } = rule;
	if (onConflict === undefined) {
		return;
	}
	if (rule.cardinality !== 'one') {
		throw new Error(`${ label }: "onConflict" needs cardinality 'one'.`);
	}
	if (!isRecord(onConflict) || typeof onConflict.releaseFrom !== 'string' || onConflict.releaseFrom === '') {
		throw new Error(`${ label }: "onConflict.releaseFrom" must be a field name.`);
	}
	const { recordIn } = onConflict;
	if (recordIn !== undefined && (typeof recordIn !== 'string' || recordIn === '' || recordIn === rule.targetField)) {
		throw new Error(`${ label }: "onConflict.recordIn" must be a field other than "targetField".`);
	}
}

/**
 * Throws a descriptive error unless the
 * value has the shape of an Accession rule.
 * @param rule The value.
 * @param owner The class name used in error messages.
 * @param position The rule's position in the list,
 * used until its `id` is known.
 * @returns The rule's `id`.
 */
function assertRule(
	rule: unknown,
	owner: string,
	position: number
): string {
	if (!isRecord(rule)) {
		throw new Error(`${ owner }: Accession rule ${ position } must be an object.`);
	}
	const { id } = rule;
	if (typeof id !== 'string' || id === '') {
		throw new Error(`${ owner }: Accession rule ${ position } needs a non-empty "id".`);
	}
	const label = `${ owner }: Accession rule "${ id }"`;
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
	assertRelease(
		rule,
		label
	);
	if (typeof rule.strict !== 'boolean') {
		throw new Error(`${ label }: "strict" must be true or false.`);
	}
	return id;
}

/**
 * Throws when a rule reads a field that is not in the class's layout.
 * @param rules The rules.
 * @param keys The layout keys of the class that declares them.
 * @param owner The class name used in the error message.
 */
export function assertRuleFields(
	rules: AccessionRule[],
	keys: readonly string[],
	owner: string
): void {
	rules.forEach((rule) => {
		const read = [
			...rule.from,
			...rule.values === 'self' ? [] : rule.values.fields
		];
		const unknown = read.find((field) => !keys.includes(field));
		if (unknown !== undefined) {
			throw new Error(`${ owner }: Accession rule "${ rule.id }" reads "${ unknown }", which the class does not have.`);
		}
	});
}

/**
 * Returns whether a value is a list of non-empty strings.
 * @param value The value.
 * @returns Whether it is a list of non-empty strings.
 */
export function isStringList(value: unknown): value is string[] {
	return Array.isArray(value) && value.every((item) => typeof item === 'string' && item !== '');
}