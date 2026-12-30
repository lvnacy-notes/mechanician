/** @file Tests starting and stopping the runtime. */
import {
	describe,
	expect,
	it,
	vi
} from 'vitest';
import { App } from 'obsidian-test-mocks/obsidian';
import { startRuntime } from './runtime';
import { DEFAULT_SETTINGS, type RuntimeHost } from './types';

function buildHost(persisted: unknown): RuntimeHost {
	return {
		addCommand: vi.fn(),
		addSettingTab: vi.fn(),
		app: App.createConfigured__().asOriginalType__(),
		loadData: vi.fn().mockResolvedValue(persisted),
		saveData: vi.fn().mockResolvedValue(undefined)
	};
}

describe('startRuntime', () => {
	it('normalizes whatever the host has persisted', async () => {
		const host = buildHost({ greeting: 42 });

		const runtime = await startRuntime(host);

		expect(runtime.settings).toEqual(DEFAULT_SETTINGS);
	});

	it('saves the settings when stopped', async () => {
		const host = buildHost({ vaultSchemaPath: 'V.md' });
		const runtime = await startRuntime(host);

		await runtime.stop();

		expect(host.saveData).toHaveBeenCalledWith({
			...DEFAULT_SETTINGS,
			vaultSchemaPath: 'V.md'
		});
	});

	it('claims the orthodox classes and adds the Core commands', async () => {
		const host = buildHost({});

		const { api } = await startRuntime(host);

		expect(api.v1.registry.list()).toEqual([
			'archive',
			'artifact',
			'belief-system',
			'event',
			'image',
			'manuscript',
			'organization',
			'person',
			'place',
			'scene',
			'story',
			'timeline'
		]);
		expect(host.addCommand)
			.toHaveBeenCalledWith(expect.objectContaining({ id: 'core-create-image' }));
	});

	it('refuses to create a class that drops a key of its orthodox parent', async () => {
		const host = buildHost({});
		const { api } = await startRuntime(host);
		class Child extends api.v1.core.Image {
			static override fieldLayout(): { key: string }[] {
				return [{ key: 'class' }];
			}
		}

		const creation = new Child(host.app, { filename: 'New' }).create();

		await expect(creation).rejects.toThrow('from Image');
		expect(host.app.vault.getAbstractFileByPath('New.md')).toBeNull();
	});
});