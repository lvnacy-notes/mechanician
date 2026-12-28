/** @file The default settings and the normalizing of persisted ones. */
import { isRecord } from '../engine';
import { DEFAULT_SETTINGS, type PluginSettings } from '../types';

/**
 * Returns a complete PluginSettings object from persisted data of unknown
 * shape. Missing, malformed or unknown fields fall back to the defaults.
 * @param raw The persisted data.
 * @returns The settings.
 */
export function normalizeSettings(raw: unknown): PluginSettings {
	const data = isRecord(raw) ? raw : {};
	const modules = isRecord(data.modules) ? data.modules : {};
	const {
		sceneTemplateEngine,
		sceneTemplateFolder,
		vaultSchemaPath
	} = data;

	return {
		modules: {
			creative: typeof modules.creative === 'boolean'
				? modules.creative
				: DEFAULT_SETTINGS.modules.creative
		},
		sceneTemplateEngine: sceneTemplateEngine === 'core' ? 'core' : 'templater',
		sceneTemplateFolder: typeof sceneTemplateFolder === 'string' ? sceneTemplateFolder : '',
		vaultSchemaPath: typeof vaultSchemaPath === 'string' ? vaultSchemaPath : ''
	};
}