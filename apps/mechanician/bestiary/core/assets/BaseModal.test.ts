/** 
 * @file Tests what the modal does with a submission that succeeds or fails.
 */
import {
	App,
	ButtonComponent
} from 'obsidian-test-mocks/obsidian';
import {
	afterEach,
	describe,
	expect,
	it,
	vi
} from 'vitest';
import {
	BaseModal,
	baseModalResult
} from './BaseModal';
import { markNoteCreated } from '../../../engine';

/**
 * Runs the Create button's click handler on a modal whose submit callback is
 * `onSubmit`.
 * @param onSubmit The submit callback.
 * @returns The spies on the modal's `close` and the button's `setDisabled`.
 */
async function submit(onSubmit: () => Promise<void>) {
	const modal = new BaseModal(
		App.createConfigured__().asOriginalType__(),
		{ onSubmit, result: baseModalResult() }
	);
	const close = vi.spyOn(modal, 'close');
	const onClick = vi.spyOn(ButtonComponent.prototype, 'onClick');
	const setDisabled = vi.spyOn(ButtonComponent.prototype, 'setDisabled');

	modal.buildSubmitButton(modal.contentEl);
	await onClick.mock.lastCall?.[0](new MouseEvent('click'));

	return {
		close,
		setDisabled
	};
}

describe('the Create button', () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	it('closes the modal when the submission succeeds', async () => {
		const { close } = await submit(() => Promise.resolve());

		expect(close).toHaveBeenCalledOnce();
	});

	it('keeps the modal open and usable when nothing was written', async () => {
		const {
			close,
			setDisabled
		} = await submit(() => Promise.reject(new Error('no such note')));
		
		expect(close).not.toHaveBeenCalled();
		expect(setDisabled).toHaveBeenLastCalledWith(false);
	});

	it('closes the modal when the note was written before the failure', async () => {
		const { close } = await submit(() => Promise.reject(markNoteCreated(new Error('push failed'))));

		expect(close).toHaveBeenCalledOnce();
	});
});