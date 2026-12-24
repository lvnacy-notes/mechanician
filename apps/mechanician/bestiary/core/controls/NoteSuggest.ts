/**
 * @file Suggests Markdown notes for a text input,
 * optionally restricted to a folder and to frontmatter `class` values.
 */
import {
	AbstractInputSuggest,
	type App,
	type TFile
} from 'obsidian';
import type { NoteSuggestOptions } from '@lvnacy/mechanician-pact';
import {
	matchesExpectedClass,
	validateExpectedClass
} from './validate-expected-class';
import { readFrontmatter } from '../../../engine';

/**
 * Suggests Markdown notes for a text input,
 * optionally restricted to a folder and to frontmatter `class` values.
 * The caller assigns `onSelectCb`, which receives the selected note.
 */
export class NoteSuggest extends AbstractInputSuggest<TFile> {
	private readonly expectedClass: string[] | undefined;
	private readonly folderPath: string | undefined;

	/**
	 * Called with the selected note. The caller assigns it;
	 * selecting a note before it is assigned throws.
	 */
	onSelectCb: (file: TFile) => void = () => {
		throw new Error('NoteSuggest: onSelectCb was not assigned.');
	};

	/**
	 * Validates `expectedClass` and stores the folder restriction
	 * and class filter. Throws when `expectedClass` is defined but
	 * is not an array of strings.
	 * @param app The Obsidian app.
	 * @param inputEl The input the suggestions attach to.
	 * @param options The folder restriction and class filter.
	 */
	constructor(
		app: App,
		inputEl: HTMLInputElement,
		{
			folderPath,
			resolveFolderPath,
			expectedClass,
		}: NoteSuggestOptions = {}
	) {
		super(
			app,
			inputEl
		);
		validateExpectedClass(
			expectedClass,
			'NoteSuggest'
		);
		this.folderPath = resolveFolderPath
			? resolveFolderPath(
				app,
				folderPath
			)
			: folderPath;
		this.expectedClass = expectedClass;
	}

	/**
	 * Returns notes inside the folder restriction, with an accepted `class`,
	 * whose basename contains the query, sorted by basename.
	 * @param query The text typed so far.
	 * @returns The matching notes.
	 */
	protected override getSuggestions(query: string): TFile[] {
		const lowerQuery = query.toLowerCase();
		return this.app.vault
			.getMarkdownFiles()
			.filter((file) => {
				if (this.folderPath && !file.path.startsWith(`${ this.folderPath }/`)) {
					return false;
				}
				if (!matchesExpectedClass(
					this.expectedClass,
					readFrontmatter(
						this.app,
						file
					).class
				)) {
					return false;
				}
				return file.basename.toLowerCase().includes(lowerQuery);
			})
			.sort((
				a,
				b
			) => a.basename.localeCompare(b.basename));
	}

	/**
	 * Renders the note basename in the suggestion list.
	 * @param file The suggested note.
	 * @param el The suggestion element.
	 */
	renderSuggestion(
		file: TFile,
		el: HTMLElement
	): void {
		el.setText(file.basename);
	}

	/**
	 * Fills the input with the note basename,
	 * closes the list, and calls `onSelectCb(file)`.
	 * @param file The selected note.
	 */
	override selectSuggestion(file: TFile): void {
		this.setValue(file.basename);
		this.close();
		this.onSelectCb(file);
	}
}