/** @file Tests normalizing persisted settings. */
import {
	describe,
	expect,
	it
} from 'vitest';
import { normalizeSettings } from './normalizeSettings';
import { DEFAULT_SETTINGS } from '../types';

describe('normalizeSettings', () => {
	it('returns the defaults when nothing has been persisted', () => {
		const result = normalizeSettings(null);

		expect(result).toEqual(DEFAULT_SETTINGS);
	});

	it('returns the defaults when the persisted data is not an object', () => {
		const result = normalizeSettings('corrupt');

		expect(result).toEqual(DEFAULT_SETTINGS);
	});

	it('fills in fields missing from older persisted data', () => {
		const result = normalizeSettings({ vaultSchemaPath: 'V.md' });

		expect(result).toEqual({ ...DEFAULT_SETTINGS, vaultSchemaPath: 'V.md' });
	});

	it('replaces fields of the wrong type with their defaults', () => {
		const result = normalizeSettings({ modules: 'yes', vaultSchemaPath: 42 });

		expect(result).toEqual(DEFAULT_SETTINGS);
	});

	it('drops fields it does not recognize', () => {
		const result = normalizeSettings({ legacyField: true });

		expect(result).not.toHaveProperty('legacyField');
	});
});