/** @file Tests reading and saving through the settings tab. */
import type { Plugin } from 'obsidian';
import {
	describe,
	expect,
	it,
	vi
} from 'vitest';
import { SettingsTab } from './SettingsTab';
import { buildApp } from '../test/fakes';
import { DEFAULT_SETTINGS } from '../types';

/** Builds a tab over a copy of the default settings. */
function buildTab() {
	const settings = { ...DEFAULT_SETTINGS, modules: { ...DEFAULT_SETTINGS.modules } };
	const save = vi.fn().mockResolvedValue(undefined);
	const tab = new SettingsTab(buildApp(), {
		plugin: {} as Plugin,
		settings,
		save
	});
	return {
		save,
		settings,
		tab
	};
}

describe('SettingsTab', () => {
	it('saves a changed module toggle', async () => {
		const {
			save,
			settings,
			tab
		} = buildTab();

		await tab.setControlValue('creative', false);

		expect(settings.modules.creative).toBe(false);
		expect(save).toHaveBeenCalledOnce();
	});

	it('ignores a value of the wrong type', async () => {
		const {
			save,
			settings,
			tab
		} = buildTab();

		await tab.setControlValue('sceneTemplateEngine', 'other');

		expect(settings.sceneTemplateEngine).toBe('templater');
		expect(save).not.toHaveBeenCalled();
	});
});