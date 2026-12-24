/** @file Builds a `---`-delimited frontmatter block from a fields object. */
import { stringifyYaml } from 'obsidian';
import type { FrontmatterValue } from '@lvnacy/mechanician-pact';

/**
 * Throws when a string holds a `#`.
 * Checks every string inside a list or mapping,
 * and every mapping key.
 * @param key The frontmatter key the value belongs to, named in the error.
 * @param value The value.
 */
export function assertNoHash(
	key: string,
	value: FrontmatterValue | undefined
): void {
	if (key.includes('#') || typeof value === 'string' && value.includes('#')) {
		throw new Error(`The frontmatter field "${ key }" cannot contain "#".`);
	}

	if (Array.isArray(value)) {
		value.forEach((item) => assertNoHash(
			key,
			item
		));
		return;
	}

	if (typeof value === 'object' && value !== null) {
		for (const [
			childKey,
			childValue
		] of Object.entries(value)) {
			assertNoHash(
				childKey,
				childValue
			);
		}
	}
}

/**
 * Builds a frontmatter block from a fields object, serialized by Obsidian's
 * `stringifyYaml`. Keys render in insertion order, and an empty value renders
 * as a bare key. Throws when a key or value holds a `#`, or when a list holds
 * a list or mapping.
 * @param fields The frontmatter fields.
 * @returns The block, including both `---` delimiters.
 */
export function buildFrontmatterBlock(fields: Record<
	string,
	FrontmatterValue | undefined
>): string {
	const entries = Object.entries(fields).map(([
		key,
		value
	]) => formatEntry(
		key,
		value
	));

	return [
		'---',
		...entries,
		'---',
	].join('\n');
}

/**
 * Formats one field as frontmatter text.
 * @param key The frontmatter key.
 * @param value The value.
 * @returns The text, without a trailing newline.
 */
function formatEntry(
	key: string,
	value: FrontmatterValue | undefined
): string {
	assertNoHash(
		key,
		value
	);

	if (Array.isArray(value) && value.some((item) => typeof item === 'object' && item !== null)) {
		throw new Error(`The list "${ key }" holds a value that is not text, a number, or a boolean.`);
	}

	if (isEmpty(value)) {
		return stringifyYaml({ [key]: '' }).replace(
			/ ""\n?$/,
			''
		);
	}

	return stringifyYaml({ [key]: value }).trimEnd();
}

/**
 * Returns whether a value renders as a bare key:
 * `undefined`, `null`, an empty string, an empty list,
 * or an empty mapping.
 * @param value The value.
 * @returns Whether it is empty.
 */
function isEmpty(value: FrontmatterValue | undefined): boolean {
	if (value === undefined || value === null || value === '') {
		return true;
	}
	return typeof value === 'object' && Object.keys(value).length === 0;
}