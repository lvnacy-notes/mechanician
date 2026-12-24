/**
 * @file Suggests values already used for a frontmatter key across the vault.
 */
import {
	AbstractInputSuggest,
	type App
} from 'obsidian';
import {
	matchesExpectedClass,
	validateExpectedClass
} from './validate-expected-class';
import { readFrontmatter } from '../../../engine';
import type { ValueSuggestOptions } from '../../../types';

/**
 * Suggests values already used for a frontmatter key across the vault.
 * In `list` mode it completes only the fragment after the last comma.
 * The caller assigns `onSelectCb`, which receives the resulting input value.
 */
export class ValueSuggest extends AbstractInputSuggest<string> {
	private readonly expectedClass: string[] | undefined;
	private readonly frontmatterKey: string;
	private readonly inputEl: HTMLInputElement;
	private readonly mode: 'single' | 'list';

	/**
	 * Called with the new input value. The caller assigns it;
	 * selecting a value before it is assigned throws.
	 */
	onSelectCb: (value: string) => void = () => {
		throw new Error('ValueSuggest: onSelectCb was not assigned.');
	};

	/**
	 * Stores the key, mode, and optional class filter. Throws when
	 * `expectedClass` is defined but is not an array of strings.
	 * @param app The Obsidian app.
	 * @param inputEl The input the suggestions attach to.
	 * @param frontmatterKey The frontmatter key scanned across the vault.
	 * @param options The mode and class filter.
	 */
	constructor(
		app: App,
		inputEl: HTMLInputElement,
		frontmatterKey: string,
		{
			mode = 'single',
			expectedClass
		}: ValueSuggestOptions = {}
	) {
		super(
			app,
			inputEl
		);
		validateExpectedClass(
			expectedClass,
			'ValueSuggest'
		);
		this.expectedClass = expectedClass;
		this.frontmatterKey = frontmatterKey;
		this.inputEl = inputEl;
		this.mode = mode;
	}

	/**
	 * Returns the unique values of the frontmatter key across a vault, sorted.
	 * @returns The values.
	 */
	collectKnownValues(): string[] {
		const values = new Set<string>();
		for (const file of this.app.vault.getMarkdownFiles()) {
			const frontmatter = readFrontmatter(
				this.app,
				file
			);
			if (!matchesExpectedClass(
				this.expectedClass,
				frontmatter.class
			)) {
				continue;
			}
			for (const value of toValueStrings(frontmatter[this.frontmatterKey])) {
				values.add(value);
			}
		}
		return Array.from(values).sort((
			a,
			b
		) => a.localeCompare(b));
	}

	/**
	 * Returns the active query: the text after the last
	 * comma in `list` mode, otherwise the whole query.
	 * @param query The text typed so far.
	 * @returns The active fragment.
	 */
	currentFragment(query: string): string {
		if (this.mode !== 'list') {
			return query;
		}
		const lastComma = query.lastIndexOf(',');
		return lastComma === -1 ? query.trim() : query.slice(lastComma + 1).trim();
	}

	/**
	 * Returns known values that contain the active fragment.
	 * @param query The text typed so far.
	 * @returns The matching values.
	 */
	protected override getSuggestions(query: string): string[] {
		const fragment = this.currentFragment(query).toLowerCase();
		return this.collectKnownValues().filter((value) => value.toLowerCase().includes(fragment));
	}

	/**
	 * Renders the value in the suggestion list.
	 * @param value The suggested value.
	 * @param el The suggestion element.
	 */
	renderSuggestion(
		value: string,
		el: HTMLElement
	): void {
		el.setText(value);
	}

	/**
	 * Fills the input, closes the list, and calls
	 * `onSelectCb` with the new input value. In `list`
	 * mode it replaces the last fragment and appends `, `.
	 * @param value The selected value.
	 */
	override selectSuggestion(value: string): void {
		if (this.mode === 'list') {
			const current = this.inputEl.value;
			const lastComma = current.lastIndexOf(',');
			const prefix = lastComma === -1 ? '' : `${ current.slice(
				0,
				lastComma + 1
			) } `;
			const newValue = `${ prefix }${ value }, `;
			this.setValue(newValue);
			this.close();
			this.onSelectCb(newValue);
		} else {
			this.setValue(value);
			this.close();
			this.onSelectCb(value);
		}
	}
}

/**
 * Returns the truthy text, number, and boolean values
 * held by a frontmatter value or a list of them, as strings.
 * @param raw The frontmatter value.
 * @returns The values as strings.
 */
function toValueStrings(raw: unknown): string[] {
	const items: unknown[] = Array.isArray(raw) ? raw : [raw];
	return items.flatMap((item) => {
		if ((typeof item === 'string' || typeof item === 'number' || typeof item === 'boolean') && item) {
			return [String(item)];
		}
		return [];
	});
}