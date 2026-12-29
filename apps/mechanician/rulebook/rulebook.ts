/** @file Builds Accession rules, and patches a rule list. */
import type {
	AccessionRule,
	AccessionRulePatch,
	CarryRuleOptions,
	ClaimRuleOptions,
	LinkRuleOptions
} from '@lvnacy/mechanician-pact';

/**
 * Builds a rule that copies the notes linked from one of the creating note's
 * fields into the field of the same name on each target.
 * @param options The source fields, the field to carry, and the targets.
 * @returns The rule.
 */
export function carry(options: CarryRuleOptions): AccessionRule {
	const {
		field,
		from,
		strict,
		targetClass,
		through
	} = options;

	return {
		cardinality: 'many',
		from: [...from],
		id: ruleId(
			from,
			field,
			through
		),
		strict,
		targetClass: [...targetClass],
		targetField: field,
		...through !== undefined && { through },
		values: { fields: [field] }
	};
}

/**
 * Builds a rule that writes a link to the creating note into a single-link
 * field, replacing the link held there and releasing the target from the
 * previous holder.
 * @param options The source fields, the target field, the targets, and the
 * fields that release and record the previous holder.
 * @returns The rule.
 */
export function claim(options: ClaimRuleOptions): AccessionRule {
	const {
		from,
		into,
		recordIn,
		releaseFrom,
		strict,
		targetClass
	} = options;

	return {
		cardinality: 'one',
		from: [...from],
		id: ruleId(from, into),
		onConflict: { ...recordIn !== undefined && { recordIn }, releaseFrom },
		strict,
		targetClass: [...targetClass],
		targetField: into,
		values: 'self'
	};
}

/**
 * Returns a copy of a rule that shares no list or object with it.
 * @param rule The rule.
 * @returns The copy.
 */
function copyRule(rule: AccessionRule): AccessionRule {
	const {
		from,
		onConflict,
		targetClass,
		values
	} = rule;

	return {
		...rule,
		from: [...from],
		...onConflict && { onConflict: { ...onConflict } },
		targetClass: [...targetClass],
		values: values === 'self' ? values : { fields: [...values.fields] }
	};
}

/**
 * Builds a rule that appends a link to the creating note to a list field on
 * each target.
 * @param options The source fields, the target field, and the targets.
 * @returns The rule.
 */
export function link(options: LinkRuleOptions): AccessionRule {
	const {
		from,
		into,
		strict,
		targetClass
	} = options;

	return {
		cardinality: 'many',
		from: [...from],
		id: ruleId(from, into),
		strict,
		targetClass: [...targetClass],
		targetField: into,
		values: 'self'
	};
}

/**
 * Returns a new list in which the rule named `id` takes the fields `patch`
 * returns for it. The rule keeps its `id`, and the given list is not changed.
 * Throws when no rule in the list has that `id`.
 * @param rules The rule list.
 * @param change The `id` of the rule and the function that returns its new
 * fields.
 * @returns The new list.
 */
export function patchRule(
	rules: AccessionRule[],
	change: AccessionRulePatch
): AccessionRule[] {
	const { id, patch } = change;

	if (!rules.some((rule) => rule.id === id)) {
		throw new Error(`The rule list has no Accession rule "${ id }".`);
	}

	return rules.map((rule) => rule.id === id
		? {
			...copyRule(rule),
			...patch(copyRule(rule)),
			id
		}
		: copyRule(rule));
}

/**
 * Names a rule `<first source field>[.<through>]:<target field>`.
 * @param from The source fields.
 * @param targetField The field that receives the push.
 * @param through The field followed off each source note.
 * @returns The id.
 */
function ruleId(
	from: string[],
	targetField: string,
	through?: string
): string {
	const hop = through === undefined ? '' : `.${ through }`;
	return `${ from[0] }${ hop }:${ targetField }`;
}
