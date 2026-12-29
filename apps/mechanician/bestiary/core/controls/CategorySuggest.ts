/** @file Suggests the category values that can be chosen next. */
import { AbstractInputSuggest, type App } from 'obsidian';

/** Suggests the category values that can be chosen next. */
export class CategorySuggest extends AbstractInputSuggest<string> {
	private readonly offered: () => string[];

	/**
	 * Called with the chosen value. The caller assigns it;
	 * selecting a value before it is assigned throws.
	 */
	onSelectCb: (value: string) => void = () => {
		throw new Error('CategorySuggest: onSelectCb was not assigned.');
	};

	/**
	 * Stores the source of the offered values.
	 * @param app The Obsidian app.
	 * @param inputEl The input the suggestions attach to.
	 * @param offered Returns the values that can be chosen.
	 */
	constructor(
		app: App,
		inputEl: HTMLInputElement,
		offered: () => string[]
	) {
		super(app, inputEl);
		this.offered = offered;
	}

	/**
	 * Returns the offered values that contain the query.
	 * @param query The text typed so far.
	 * @returns The matching values.
	 */
	protected override getSuggestions(query: string): string[] {
		const fragment = query.trim().toLowerCase();
		return this.offered().filter((value) => value.toLowerCase().includes(fragment));
	}

	/**
	 * Renders the value in the suggestion list.
	 * @param value The suggested value.
	 * @param el The suggestion element.
	 */
	renderSuggestion(value: string, el: HTMLElement): void {
		el.setText(value);
	}

	/**
	 * Clears the input, closes the list, and calls `onSelectCb`.
	 * @param value The selected value.
	 */
	override selectSuggestion(value: string): void {
		this.setValue('');
		this.close();
		this.onSelectCb(value);
	}
}
