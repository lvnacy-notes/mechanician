/** @file Suggests vault folder paths for a text input. */
import { AbstractInputSuggest } from 'obsidian';

/**
 * Suggests vault folder paths for a text input.
 * The caller assigns `onSelectCb`, which receives the selected path.
 */
export class FolderSuggest extends AbstractInputSuggest<string> {
	/**
	 * Called with the selected path. The caller assigns it;
	 * selecting a folder before it is assigned throws.
	 */
	onSelectCb: (path: string) => void = () => {
		throw new Error('FolderSuggest: onSelectCb was not assigned.');
	};

	/**
	 * Returns folder paths, including the vault root, that contain the query.
	 * @param query The text typed so far.
	 * @returns The matching folder paths.
	 */
	protected override getSuggestions(query: string): string[] {
		const lowerQuery = query.toLowerCase();
		return this.app.vault
			.getAllFolders(true)
			.map((folder) => folder.path)
			.filter((path) => path.toLowerCase().includes(lowerQuery));
	}

	/**
	 * Renders the folder path, or `/` for an empty path.
	 * @param path The suggested folder path.
	 * @param el The suggestion element.
	 */
	renderSuggestion(
		path: string,
		el: HTMLElement
	): void {
		el.setText(path || '/');
	}

	/**
	 * Fills the input with the path, closes the list,
	 * and calls `onSelectCb(path)`.
	 * @param path The selected folder path.
	 */
	override selectSuggestion(path: string): void {
		this.setValue(path);
		this.close();
		this.onSelectCb(path);
	}
}