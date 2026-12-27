/** @file Renders the schema note a container scaffold writes. */
import { stringifyYaml } from 'obsidian';
import type { SchemaBlock } from '@lvnacy/mechanician-pact';

/** The instructions written outside the blocks. */
const INSTRUCTIONS = `# Schema

Only \`apparatus\` blocks are read. Everything else in this note is ignored.

- Keep one schema note per container and one block per class. Duplicates are ignored in favor of the first.
- A base field cannot be removed. Deleting its line has no effect.
- To add a field, put a line where it belongs with \`label\` and \`control\`. Controls: text, dropdown, multi-select, list, list-suggest, note-link, note-list, toggle. dropdown and multi-select take \`options\`. note-link and note-list take \`expectedClass\`.
- To add category values, list them under a \`category\` key.
- A block's class must belong to this module, or the operation is cancelled.
- \`<name>\` lines mark fields whose keys are decided when a note is written.
`;

/**
 * Returns the note's content.
 * @param blocks The blocks, keyed by class.
 * @returns The content.
 */
export function renderSchemaNote(blocks: Record<string, SchemaBlock>): string {
	const rendered = Object.entries(blocks).map(([name, block]) => {
		const data = block.category?.length
			? { category: block.category, fields: block.fields }
			: { fields: block.fields };
		return `\`\`\`apparatus: ${ name }\n${ stringifyYaml(data) }\`\`\`\n`;
	});
	return `${ INSTRUCTIONS }\n${ rendered.join('\n') }`;
}