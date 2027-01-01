/**
 * @file Starts the plugin: loads the settings,
 * claims the orthodox classes, adds the commands and menu items, builds the
 * API, and returns the running plugin.
 */
import type { Plugin } from 'obsidian';
import { buildApiV1 } from './api/v1';
import {
	Archive,
	Image,
	Manuscript,
	registerCore,
	registerCreative,
	Scene,
	Story,
	StoryArchive
} from './bestiary';
import { ClassRegistry } from './engine';
import { normalizeSettings } from './settings/normalizeSettings';
import { SettingsTab } from './settings/SettingsTab';
import type { Runtime, RuntimeHost } from './types';

/**
 * Loads the persisted settings and returns the running plugin. Everything
 * the plugin starts is stopped by the returned runtime's `stop`.
 * @param host The slice of the plugin the runtime needs from Obsidian.
 * @returns The running plugin.
 */
export async function startRuntime(host: RuntimeHost): Promise<Runtime> {
	const settings = normalizeSettings(await host.loadData());
	const registry = new ClassRegistry();
	registry.register(Archive);
	registry.register(Image);
	registry.register(Manuscript);
	registry.register(Scene);
	registry.register(Story);
	registry.register(StoryArchive);
	const folderMenuEntries = registerCreative(host, settings);
	registerCore(host, folderMenuEntries);
	host.addSettingTab(new SettingsTab(host.app, {
		plugin: host as Plugin,
		settings,
		save: () => host.saveData(settings)
	}));
	const api = { v1: buildApiV1(host.app, registry) };

	return {
		api,
		settings,
		stop: async (): Promise<void> => {
			await host.saveData(settings);
		}
	};
}