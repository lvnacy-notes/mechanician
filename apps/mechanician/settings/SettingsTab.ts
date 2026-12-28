/** @file The plugin's settings tab. */
import {
	PluginSettingTab,
	type App,
	type Plugin,
	type SettingDefinitionItem
} from 'obsidian';
import type { PluginSettings } from '../types';

/** The keys of the tab's controls. */
type SettingKey =
	| 'creative'
	| 'sceneTemplateEngine'
	| 'sceneTemplateFolder'
	| 'vaultSchemaPath';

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
			case 'sceneTemplateFolder':
				return this.settings.sceneTemplateFolder;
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
			{
				name: 'Creative module',
				desc: 'Shows the commands for stories, manuscripts, scenes, and scene templates.',
				control: { key: 'creative', type: 'toggle' }
			},
			{
				name: 'Template engine',
				desc: 'The plugin to insert your templates. "Templater" is a community plugin. '
					+ '"Core templates" is the native Obsidian template plugin. Existing templates'
					+ ' are not rewritten.',
				control: {
					key: 'sceneTemplateEngine',
					type: 'dropdown',
					options: { core: 'Core templates', templater: 'Templater' }
				}
			},
			{
				name: 'Template folder',
				desc: 'Where templates are written. Required for Core templates: choose the same '
					+ 'folder as in the Templates plugin settings. Optional for Templater: when '
					+ 'empty, templates go in the containing module folder.',
				control: {
					key: 'sceneTemplateFolder',
					type: 'folder',
					includeRoot: true
				}
			},
			{
				name: 'Vault schema note',
				desc: 'A schema note applied to every story, merged with each story\'s own schema. '
					+ 'Optional.',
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
		} else if (key === 'sceneTemplateFolder' && typeof value === 'string') {
			this.settings.sceneTemplateFolder = value;
		} else if (key === 'vaultSchemaPath' && typeof value === 'string') {
			this.settings.vaultSchemaPath = value;
		} else {
			return;
		}
		await this.save();
	}
}