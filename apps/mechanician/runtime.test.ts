import {
	describe,
	expect,
	it,
	vi
} from 'vitest';
import { App } from 'obsidian-test-mocks/obsidian';
import { startRuntime } from './runtime';
import { DEFAULT_SETTINGS } from './settings/normalizeSettings';
import type { RuntimeHost } from './types';

function buildHost(persisted: unknown): RuntimeHost {
	return {
		addCommand: vi.fn(),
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
		const host = buildHost({ enabled: false });
		const runtime = await startRuntime(host);

		await runtime.stop();

		expect(host.saveData).toHaveBeenCalledWith({
			...DEFAULT_SETTINGS,
			enabled: false
		});
	});
});
describe('the plugin API', () => {
	it('claims the orthodox classes and adds the Core command', async () => {
		const host = buildHost({});
		const { api } = await startRuntime(host);

		expect(api.v1.registry.list()).toEqual(['archive', 'image']);
		expect(host.addCommand)
			.toHaveBeenCalledWith(expect.objectContaining({ id: 'core-create-image' }));
	});

	it('refuses a class that does not extend BaseClass', async () => {
		const { api } = await startRuntime(buildHost({}));
		class Loose {}

		expect(() => api.v1.registry.register(Loose as never)).toThrow('extending BaseClass');
		await expect(api.v1.engine.createNote({} as never)).rejects.toThrow('extending BaseClass');
	});
});