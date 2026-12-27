/** @file Reads the `apparatus` blocks of a schema note. */
import { parseYaml } from 'obsidian';
import type {
	ControlName,
	SchemaBlock,
	SchemaFieldEntry
} from '@lvnacy/mechanician-pact';
import { isStringList } from '../accession/validate-rule';
import { isRecord } from '../frontmatter/read-frontmatter';

const CONTROLS: ControlName[] = [
	'dropdown',
	'list',
	'list-suggest',
	'multi-select',
	'note-link',
	'note-list',
	'text',
	'toggle'
];

/** Matches a fenced `apparatus` block, capturing its class and content. */
const FENCE = /^(`{3,})apparatus:[ \t]*(\S+)[ \t]*\r?\n([\s\S]*?)^\1[ \t]*$/gm;

/**
 * Returns the blocks of a schema note, keyed by class. The first block of a
 * class wins. Throws on a malformed block.
 * @param content The note's content.
 * @returns The blocks.
 */
export function parseSchema(content: string): Record<string, SchemaBlock> {
	const blocks: Record<string, SchemaBlock> = {};
	for (const [
		,
		,
		className = '',
		yaml = ''
	] of content.matchAll(FENCE)) {
		blocks[className] ??= toBlock(className, parseYaml(yaml));
	}
	return blocks;
}

/**
 * Returns whether a value is a field entry.
 * @param value The value.
 * @returns Whether it is a field entry.
 */
function isFieldEntry(value: unknown): value is SchemaFieldEntry {
	if (typeof value === 'string') {
		return true;
	}
	if (!isRecord(value)) {
		return false;
	}
	return Object.values(value).every((definition) => {
		if (!isRecord(definition) || typeof definition.label !== 'string') {
			return false;
		}
		const {
			control,
			expectedClass,
			options
		} = definition;
		const needsOptions = control === 'dropdown' || control === 'multi-select';
		return CONTROLS.some((name) => name === control)
			&& (!needsOptions || isStringList(options))
			&& (expectedClass === undefined || isStringList(expectedClass));
	});
}

/**
 * Validates one parsed block.
 * @param className The class the block names.
 * @param value The parsed YAML.
 * @returns The block.
 */
function toBlock(
	className: string,
	value: unknown
): SchemaBlock {
	const fields: unknown = isRecord(value) ? value.fields : undefined;
	const category: unknown = isRecord(value) ? value.category : undefined;
	if (!Array.isArray(fields) || !fields.every(isFieldEntry)) {
		throw new Error(`The "${ className }" schema block needs a valid fields list.`);
	}
	if (category !== undefined && category !== null && !isStringList(category)) {
		throw new Error(`The "${ className }" schema block: category must be a list of text.`);
	}
	return { category: category ?? undefined, fields };
}