/**
 * @file Tests what the modal does with a submission that succeeds or fails.
 */
import {
	AbstractInputSuggest,
	AbstractTextComponent,
	App,
	ButtonComponent,
	ExtraButtonComponent
} from 'obsidian-test-mocks/obsidian';
import {
	afterEach,
	describe,
	expect,
	it,
	vi
} from 'vitest';
import { BaseModal, baseModalResult } from './BaseModal';
import { CategorySuggest } from '../controls';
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

	return { close, setDisabled };
}

describe('BaseModal.buildSubmitButton', () => {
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

describe('BaseModal.buildCategorySetting', () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	it('adds chosen values and removes dependents with their parent', () => {
		const result = baseModalResult();
		const modal = new BaseModal(
			App.createConfigured__().asOriginalType__(),
			{ onSubmit: () => Promise.resolve(), result }
		);
		const created = vi.spyOn(AbstractInputSuggest.prototype, 'constructor2__');
		const onClick = vi.spyOn(ExtraButtonComponent.prototype, 'onClick');

		modal.buildCategorySetting(modal.contentEl, {
			objectClass: {
				categoryOptions: () => [
					{ pickOne: true, values: ['religious'] },
					{ requires: 'religious', values: ['cult'] }
				]
			}
		});
		const suggest = created.mock.contexts[0] as CategorySuggest;
		suggest.selectSuggestion('religious');
		suggest.selectSuggestion('cult');
		expect(result.category).toEqual(['religious', 'cult']);

		onClick.mock.calls[onClick.mock.calls.length - 2]?.[0]();
		expect(result.category).toEqual([]);
	});

	it('renders nothing for an empty vocabulary', () => {
		const modal = new BaseModal(
			App.createConfigured__().asOriginalType__(),
			{ onSubmit: () => Promise.resolve(), result: baseModalResult() }
		);

		modal.buildCategorySetting(modal.contentEl, { objectClass: { categoryOptions: () => [] } });

		expect(modal.contentEl.querySelector('input')).toBeNull();
	});
});

describe('BaseModal.buildDateSetting', () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	/**
	 * Renders a date field and enters a value into it.
	 * @param value The value the input reports.
	 * @returns The modal and its result.
	 */
	function enterDate(value: string) {
		const result = { ...baseModalResult(), 'date-start': '' };
		const modal = new BaseModal(
			App.createConfigured__().asOriginalType__(),
			{ onSubmit: () => Promise.resolve(), result }
		);
		const onChange = vi.spyOn(AbstractTextComponent.prototype, 'onChange');

		modal.buildDateSetting(modal.contentEl, { label: 'Start date', resultKey: 'date-start' });
		onChange.mock.lastCall?.[0](value);

		return { modal, result };
	}

	it('stores the day chosen in a date input', () => {
		const { modal, result } = enterDate('1887-05-03');

		expect(modal.contentEl.querySelector('input')?.type).toBe('date');
		expect(result['date-start']).toBe('1887-05-03');
	});

	it('stores an empty string for a value that is not YYYY-MM-DD', () => {
		const { result } = enterDate('12000-01-01');

		expect(result['date-start']).toBe('');
	});
});
