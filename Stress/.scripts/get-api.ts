/** @file Reaches the Mechanician API through the plugin instance. */

import type { App } from 'obsidian';

import type {
	MechanicianApi,
	MechanicianApiV1,
} from '@lvnacy/mechanician-pact';

/**
 * Returns the Mechanician v1 API. Throws when the plugin is not enabled or has not finished loading.
 * @param app The Obsidian app.
 * @returns The API.
 */
export function getApi(app: App): MechanicianApiV1 {
	const { plugins } = (app as unknown as {
		plugins: { plugins: Record<string, { api: MechanicianApi } | undefined> };
	}).plugins;
	const plugin = plugins['mechanician'];
	if (!plugin) {
		throw new Error('Mechanician is not enabled.');
	}
	return plugin.api.v1;
}