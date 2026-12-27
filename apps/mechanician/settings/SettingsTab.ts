/** @file The plugin's settings tab. */
import {
	PluginSettingTab,
	type App,
	type Plugin,
	type SettingDefinitionItem
} from 'obsidian';
import type { PluginSettings } from '../types';

/** The keys of the tab's controls. */
type SettingKey = 'creative' | 'sceneTemplateEngine' | 'vaultSchemaPath';

/** Declares the settings, and reads and saves the live ones. */
export class SettingsTab extends PluginSettingTab {
	private readonly save: () => Promise<void>;
	private readonly settings: PluginSettings;

	/**
	 * Stores the live settings and how to save them.
	 * @param app The Obsidian app.
	 * @param options The plugin, the settings, and the save function.
	 */
	constructor(app: App, options: {
		plugin: Plugin;
		settings: PluginSettings;
		save: () => Promise<void>;
	}) {
		super(app, options.plugin);
		this.save = options.save;
		this.settings = options.settings;
	}

	/**
	 * Returns the value a control shows.
	 * @param key The control key.
	 * @returns The value, or `undefined` for an unknown key.
	 */
	override getControlValue(key: string): unknown {
		switch (key) {
			case 'creative':
				return this.settings.modules.creative;
			case 'sceneTemplateEngine':
				return this.settings.sceneTemplateEngine;
			case 'vaultSchemaPath':
				return this.settings.vaultSchemaPath;
			default:
				return undefined;
		}
	}

	/**
	 * Returns the settings the tab renders and Obsidian searches.
	 * @returns The definitions.
	 */
	override getSettingDefinitions(): SettingDefinitionItem<SettingKey>[] {
		return [
			{ name: 'Creative module', control: { key: 'creative', type: 'toggle' } },
			{
				name: 'Scene template engine',
				control: {
					key: 'sceneTemplateEngine',
					type: 'dropdown',
					options: { core: 'Core templates', templater: 'Templater' }
				}
			},
			{
				name: 'Vault schema note',
				control: {
					key: 'vaultSchemaPath',
					type: 'file',
					filter: (file) => file.extension === 'md'
				}
			}
		];
	}

	/**
	 * Stores a control's value and saves. A value of the wrong type and an
	 * unknown key are ignored.
	 * @param key The control key.
	 * @param value The new value.
	 */
	override async setControlValue(key: string, value: unknown): Promise<void> {
		if (key === 'creative' && typeof value === 'boolean') {
			this.settings.modules.creative = value;
		} else if (key === 'sceneTemplateEngine' && (value === 'core' || value === 'templater')) {
			this.settings.sceneTemplateEngine = value;
		} else if (key === 'vaultSchemaPath' && typeof value === 'string') {
			this.settings.vaultSchemaPath = value;
		} else {
			return;
		}
		await this.save();
	}
}