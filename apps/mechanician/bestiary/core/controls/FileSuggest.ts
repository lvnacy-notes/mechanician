/** @file Suggests non-Markdown vault files for a text input. */
import {
	AbstractInputSuggest,
	type TFile
} from 'obsidian';

/**
 * Suggests non-Markdown vault files for a text input.
 * The caller assigns `onSelectCb`, which receives the selected file.
 */
export class FileSuggest extends AbstractInputSuggest<TFile> {
	/**
	 * Called with the selected file. The caller assigns it;
	 * selecting a file before it is assigned throws.
	 */
	onSelectCb: (file: TFile) => void = () => {
		throw new Error('FileSuggest: onSelectCb was not assigned.');
	};

	/**
	 * Returns non-Markdown files whose path contains the query, sorted by path.
	 * @param query The text typed so far.
	 * @returns The matching files.
	 */
	protected override getSuggestions(query: string): TFile[] {
		const lowerQuery = query.toLowerCase();
		return this.app.vault
			.getFiles()
			.filter((file) => file.extension !== 'md')
			.filter((file) => file.path.toLowerCase().includes(lowerQuery))
			.sort((
				a,
				b
			) => a.path.localeCompare(b.path));
	}

	/**
	 * Renders the file path in the suggestion list.
	 * @param file The suggested file.
	 * @param el The suggestion element.
	 */
	renderSuggestion(
		file: TFile,
		el: HTMLElement
	): void {
		el.setText(file.path);
	}

	/**
	 * Fills the input with the file path,
	 * closes the list, and calls `onSelectCb(file)`.
	 * @param file The selected file.
	 */
	override selectSuggestion(file: TFile): void {
		this.setValue(file.path);
		this.close();
		this.onSelectCb(file);
	}
}