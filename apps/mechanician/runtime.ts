/**
 * @file Starts the plugin: loads the settings,
 * builds the registry and the API, and returns the running plugin.
 */
import { buildApiV1 } from './api/v1';
import { ClassRegistry } from './registry';
import { normalizeSettings } from './settings/normalizeSettings';
import type {
	Runtime,
	RuntimeHost
} from './types';

/**
 * Loads the persisted settings and returns the running plugin. Everything
 * the plugin starts is stopped by the returned runtime's `stop`.
 * @param host The slice of the plugin the runtime needs from Obsidian.
 * @returns The running plugin.
 */
export async function startRuntime(host: RuntimeHost): Promise<Runtime> {
	const settings = normalizeSettings(await host.loadData());
	const api = { v1: buildApiV1(
		host.app,
		new ClassRegistry()
	) };

	return {
		api,
		settings,
		stop: async (): Promise<void> => {
			await host.saveData(settings);
		},
	};
}