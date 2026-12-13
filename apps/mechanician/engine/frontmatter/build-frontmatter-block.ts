/** @file Builds a `---`-delimited frontmatter block from a fields object. */

import type { FrontmatterValue } from '@lvnacy/mechanician-pact';

/**
 * Builds a frontmatter block from a fields object. Keys render in insertion order.
 * @param fields The frontmatter fields.
 * @returns The block, including both `---` delimiters.
 */
export function buildFrontmatterBlock(fields: Record<string, FrontmatterValue | undefined>): string {
	const lines = Object.entries(fields).flatMap(([key, value]) => formatLines(
		key,
		value,
		0
	));
	return [
		'---',
		...lines,
		'---'
	].join('\n');
}

/**
 * Formats one key and value as frontmatter lines. A plain object renders as a mapping, a list as `- item` lines, and a string containing a newline as a `|-` block scalar. An empty value renders as a bare key.
 * @param key The frontmatter key.
 * @param value The value.
 * @param indent The nesting level.
 * @returns The lines.
 */
function formatLines(key: string, value: FrontmatterValue | undefined, indent: number): string[] {
	const pad = '  '.repeat(indent);

	if (value === undefined || value === null || value === '') {
		return [`${ pad }${ key }:`];
	}

	if (Array.isArray(value)) {
		if (value.length === 0) {
			return [`${ pad }${ key }:`];
		}
		return [`${ pad }${ key }:`,...value.map((item) => `${ pad }  - ${ formatListItem(key, item) }`),];
	}

	if (typeof value === 'object') {
		const entries = Object.entries(value);
		if (entries.length === 0) {
			return [`${ pad }${ key }:`];
		}
		return [`${ pad }${ key }:`,...entries.flatMap(([childKey, childValue]) => formatLines(
			childKey,
			childValue,
			indent + 1
		)),];
	}

	if (typeof value === 'string' && value.includes('\n')) {
		return [`${ pad }${ key }: |-`,...value.split('\n').map((line) => `${ pad }  ${ line }`),];
	}

	return [`${ pad }${ key }: ${ formatScalarValue(value) }`];
}

/**
 * Formats one list element. Throws when it is a nested list or object.
 * @param key The key of the list.
 * @param item The list element.
 * @returns The element as frontmatter text.
 */
function formatListItem(key: string, item: FrontmatterValue): string {
	if (typeof item === 'string' || typeof item === 'number' || typeof item === 'boolean') {
		return formatScalarValue(item);
	}
	throw new Error(`The list "${ key }" holds a value that is not text, a number, or a boolean.`);
}

/**
 * Formats a scalar as frontmatter text, double-quoting a string that begins with `[` and escaping its embedded double quotes.
 * @param value The scalar.
 * @returns The frontmatter text.
 */
function formatScalarValue(value: string | number | boolean): string {
	if (typeof value === 'string' && value.startsWith('[')) {
		return `"${ value.replace(/"/g, '\\"') }"`;
	}
	return String(value);
}
