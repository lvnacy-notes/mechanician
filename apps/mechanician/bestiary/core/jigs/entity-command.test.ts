/** @file Tests which schema a Core Entity command loads. */
import type { App as ObsidianApp } from 'obsidian';
import type { EntityModalOptions, PersonModalResult } from '@lvnacy/mechanician-pact';
import {
	afterEach,
	describe,
	expect,
	it,
	vi
} from 'vitest';
import { App } from 'obsidian-test-mocks/obsidian';
import { buildEntityCommand } from './entity-command';
import { Person } from '../assets/Person';
import { fileOf } from '../../../test/fakes';
import { DEFAULT_SETTINGS } from '../../../types';

/**
 * Builds a schema note holding one `person` block.
 * @param label The label of its added field.
 * @returns The content.
 */
function personSchema(label: string): string {
	return `\`\`\`apparatus: person\nfields:\n  - mood: { control: text, label: ${ label } }\n\`\`\`\n`;
}

/**
 * Runs the Create person command until it opens its modal.
 * @param app The app.
 * @returns The options the modal was given.
 */
function runCommand(app: ObsidianApp): Promise<EntityModalOptions<PersonModalResult>> {
	return new Promise((resolve) => {
		const command = buildEntityCommand<PersonModalResult>({
			app,
			classValue: 'person',
			createInstance: (options) => new Person(app, options),
			name: 'Create person',
			openModal: resolve,
			resolveFolder: () => Promise.resolve(''),
			settings: { ...DEFAULT_SETTINGS, vaultSchemaPath: 'vault-schema.md' }
		});
		command.callback?.();
	});
}

describe('buildEntityCommand', () => {
	const files = {
		'Tale/Tale.md': '---\nclass: story\n---\n',
		'Tale/tale-schema.md': personSchema('Story'),
		'vault-schema.md': personSchema('Vault')
	};

	afterEach(() => {
		vi.restoreAllMocks();
	});

	it.each([
		[
			'the story schema inside a story',
			'Tale/Tale',
			'Story'
		],
		[
			'the vault schema outside a container',
			'vault-schema',
			'Vault'
		]
	])('applies %s', async (
		_case,
		active,
		label
	) => {
		const app = App.createConfigured__({ files }).asOriginalType__();
		vi.spyOn(app.workspace, 'getActiveFile').mockReturnValue(fileOf(app, active));

		const { schema } = await runCommand(app);

		expect(schema?.fields).toEqual([{ mood: { control: 'text', label } }]);
	});
});