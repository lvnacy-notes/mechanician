/** @file Tests that a belief system needs a domain. */
import { App } from 'obsidian-test-mocks/obsidian';
import {
	afterEach,
	describe,
	expect,
	it,
	vi
} from 'vitest';
import { BeliefSystemModal, beliefSystemModalResult } from './assets/BeliefSystemModal';
import { buildInvokeCommand } from './create-belief-system';
import { DEFAULT_SETTINGS } from '../../types';

describe('Create belief system', () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	it('writes nothing without a domain', async () => {
		const app = App.createConfigured__().asOriginalType__();
		const opened = new Promise<BeliefSystemModal>((resolve) => {
			vi.spyOn(BeliefSystemModal.prototype, 'open')
				.mockImplementation(function (this: BeliefSystemModal) {
					resolve(this);
				});
		});
		buildInvokeCommand(app, DEFAULT_SETTINGS).callback?.();
		const modal = await opened;

		const submission = modal.onSubmit({
			...beliefSystemModalResult(),
			category: ['neutral'],
			filename: 'Creed'
		});

		await expect(submission).rejects.toThrow('domain');
		expect(app.vault.getAbstractFileByPath('Creed.md')).toBeNull();
	});
});
