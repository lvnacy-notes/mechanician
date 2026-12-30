/** @file Tests which schema blocks a container accepts. */
import {
	describe,
	expect,
	it
} from 'vitest';
import { App } from 'obsidian-test-mocks/obsidian';
import { loadSchema } from './load-schema';

/**
 * Loads the schema of a story whose module ships `scene` alone.
 * @param notes The class named by the block of each schema note.
 * @returns The blocks.
 */
function load(notes: {
	container?: string;
	vault?: string;
}) {
	const block = (name: string) => `\`\`\`apparatus: ${ name }\nfields:\n  - class\n\`\`\`\n`;
	const app = App.createConfigured__({
		files: {
			'Tale/tale-schema.md': notes.container ? block(notes.container) : '',
			'vault-schema.md': notes.vault ? block(notes.vault) : ''
		}
	}).asOriginalType__();

	return loadSchema({
		app,
		classes: ['scene'],
		folder: app.vault.getFolderByPath('Tale'),
		vaultSchemaPath: 'vault-schema.md'
	});
}

describe('loadSchema', () => {
	it('leaves out a vault block for a class of another module', async () => {
		const blocks = await load({ vault: 'person' });

		expect(blocks).toEqual({});
	});

	it('refuses a vault block for a class no module ships', async () => {
		await expect(load({ vault: 'dragon' })).rejects.toThrow('Shinji');
	});

	it('refuses a container block for a class outside the module', async () => {
		await expect(load({ container: 'person', vault: 'person' })).rejects.toThrow('Shinji');
	});
});
