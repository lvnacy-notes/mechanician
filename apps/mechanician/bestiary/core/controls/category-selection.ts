/** @file Applies the rules of a grouped category vocabulary to a selection. */
import type { CategoryGroup } from '@lvnacy/mechanician-pact';

/**
 * Returns the vocabulary with added values: joined to the group of a one-group
 * vocabulary, otherwise as a group of their own.
 * @param groups The declared groups.
 * @param additions The added values.
 * @returns The groups.
 */
export function addCategoryValues(
	groups: CategoryGroup[],
	additions: string[]
): CategoryGroup[] {
	const declared = new Set(groups.flatMap((group) => group.values));
	const added = Array.from(new Set(additions)).filter((value) => !declared.has(value));
	const [only, ...rest] = groups;

	if (added.length === 0) {
		return groups;
	}
	if (only && rest.length === 0) {
		return [{ ...only, values: [...only.values, ...added] }];
	}
	return [...groups, { values: added }];
}

/**
 * Returns the values that can be chosen next.
 * @param groups The vocabulary.
 * @param chosen The chosen values.
 * @returns The offered values.
 */
export function offeredCategoryValues(
	groups: CategoryGroup[],
	chosen: string[]
): string[] {
	return groups
		.filter((group) => !group.requires || chosen.includes(group.requires))
		.filter((group) => !group.pickOne || !group.values.some((value) => chosen.includes(value)))
		.flatMap((group) => group.values)
		.filter((value) => !chosen.includes(value));
}

/**
 * Returns the selection without a value and without the values of every group
 * that required it.
 * @param groups The vocabulary.
 * @param chosen The chosen values.
 * @param removed The value to remove.
 * @returns The remaining values.
 */
export function removeCategoryValue(
	groups: CategoryGroup[],
	chosen: string[],
	removed: string
): string[] {
	const dependents = groups
		.filter((group) => group.requires === removed)
		.flatMap((group) => group.values);

	return chosen
		.filter((value) => value !== removed)
		.filter((value) => !dependents.includes(value));
}
