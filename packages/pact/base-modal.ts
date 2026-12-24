/** @file The declaration of `BaseModal`, the modal that collects an object's creation inputs. */
import type { App, Modal } from 'obsidian';

/** The constructor of `BaseModal`. */
export type BaseModalConstructor = new (app: App, onSubmit: (result: BaseModalResult) => void | Promise<void>) => BaseModalInstance;

/** The members of a `BaseModal` instance. */
export interface BaseModalInstance extends Modal {

	/** Called with the result object when the Create button is clicked. */
	readonly onSubmit: (result: BaseModalResult) => void | Promise<void>;

	/** The values collected so far. */
	readonly result: BaseModalResult;

	/** Renders the Category field from the class's category vocabulary, falling back to a comma-separated list when it declares none. */
	buildCategorySetting(containerEl: HTMLElement, objectClass: { categoryOptions(): string[] | null }): void;
	
	/** Renders the Context field as a vault-wide note-list picker. Override to scope the results. */
	buildContextSetting(containerEl: HTMLElement): void;
	
	/** Renders a pick-one dropdown that stores the selection as a string array. */
	buildDropdownArraySetting(
		containerEl: HTMLElement,
		label: string,
		resultKey: string,
		options: string[]
	): void;
	
	/** Renders a pick-one dropdown that stores the selected string. */
	buildDropdownSetting(
		containerEl: HTMLElement,
		label: string,
		resultKey: string,
		options: string[],
		onChange?: (value: string) => void
	): void;
	
	/** Renders a text input with file suggestions that stores the file path. */
	buildFileSuggestSetting(
		containerEl: HTMLElement,
		label: string,
		resultKey: string,
		placeholder?: string
	): void;
	
	/** Renders a text input with folder suggestions that stores the folder path. */
	buildFolderSuggestSetting(
		containerEl: HTMLElement,
		label: string,
		resultKey: string,
		placeholder?: string
	): void;
	
	/** Renders a comma-separated input that stores trimmed, non-empty entries. */
	buildListSetting(
		containerEl: HTMLElement,
		label: string,
		resultKey: string,
		placeholder?: string,
		defaultValue?: string,
		vocabulary?: string[] | null
	): void;
	
	/** Renders a comma-separated input with value suggestions drawn from a frontmatter key. */
	buildListSuggestSetting(
		containerEl: HTMLElement,
		label: string,
		resultKey: string,
		frontmatterKey: string,
		placeholder?: string,
		defaultValue?: string
	): void;
	
	/** Renders one toggle per option and stores the selected options as an array. */
	buildMultiSelectSetting(
		containerEl: HTMLElement,
		label: string,
		resultKey: string,
		options: string[]
	): void;
	
	/** Renders a note picker that stores one `[[basename]]` wikilink. */
	buildNoteLinkSetting(
		containerEl: HTMLElement,
		label: string,
		resultKey: string,
		options?: NoteSuggestOptions
	): void;
	
	/** Renders a repeatable note picker that stores an array of `[[basename]]` wikilinks. */
	buildNoteListSetting(
		containerEl: HTMLElement,
		label: string,
		resultKey: string,
		options?: NoteSuggestOptions
	): void;
	
	/** Renders a note picker that stores the bare file basename. */
	buildNoteSuggestSetting(
		containerEl: HTMLElement,
		label: string,
		resultKey: string,
		options?: NoteSuggestOptions
	): void;
	
	/** Renders the Create button. Clicking it awaits `onSubmit`, closes the modal on success, and reports a failure, staying open unless the note was written. `onSubmit` throws rather than catching. */
	buildSubmitButton(containerEl: HTMLElement): void;
	
	/** Renders a plain text input that stores the entered string. */
	buildTextSetting(
		containerEl: HTMLElement,
		label: string,
		resultKey: string,
		placeholder?: string
	): void;
	
	/** Renders a text input with value suggestions drawn from a frontmatter key. */
	buildTextSuggestSetting(
		containerEl: HTMLElement,
		label: string,
		resultKey: string,
		frontmatterKey: string,
		placeholder?: string
	): void;
	
	/** Renders a single toggle that stores a boolean. */
	buildToggleSetting(
		containerEl: HTMLElement,
		label: string,
		resultKey: string,
		defaultValue?: boolean
	): void;
	
	/** Empties the modal content. */
	onClose(): void;
	
	/** Renders the shared Affiliations, Context, and Tags fields. */
	onOpen(): void;
}

/** The values a modal collects. Every modal carries the shared list fields. */
export interface BaseModalResult {
	affiliations: string[];
	context: string[];
	tags: string[];
	[key: string]: unknown;
}

/** The options a note picker accepts. */
export interface NoteSuggestOptions {
	/** Accepted frontmatter `class` values. Omit or pass an empty list to accept any. */
	expectedClass?: string[];
	/** Vault-root-relative folder to restrict results to. Omit to search the whole vault. Passed to `resolveFolderPath` as a seed when that is given. */
	folderPath?: string;
	/** The input placeholder. */
	placeholder?: string;
	/** Computes the restriction folder from `folderPath`. */
	resolveFolderPath?: (app: App, folderPath: string | undefined) => string | undefined;
}