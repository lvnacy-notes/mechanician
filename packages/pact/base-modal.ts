/**
 * @file The declaration of `BaseModal`, the modal
 * that collects an object's creation inputs.
 */
import type {
	App,
	Modal
} from 'obsidian';

/** The constructor of `BaseModal`. */
export type BaseModalConstructor = new (
	app: App,
	onSubmit: (result: BaseModalResult) => void | Promise<void>
) => BaseModalInstance;

/** The members of a `BaseModal` instance. */
export interface BaseModalInstance extends Modal {

	/** Called with the result object when the Create button is clicked. */
	readonly onSubmit: (result: BaseModalResult) => void | Promise<void>;

	/** The values collected so far. */
	readonly result: BaseModalResult;

	/** Renders the Category field from the class's category vocabulary. */
	buildCategorySetting(
		containerEl: HTMLElement,
		field: CategoryFieldOptions
	): void;
	
	/** Renders the Context field as a vault-wide note-list picker. */
	buildContextSetting(containerEl: HTMLElement): void;
	
	/** Renders a pick-one dropdown storing the selection as a string array. */
	buildDropdownArraySetting(
		containerEl: HTMLElement,
		field: ChoiceFieldOptions
	): void;
	
	/** Renders a pick-one dropdown that stores the selected string. */
	buildDropdownSetting(
		containerEl: HTMLElement,
		field: DropdownFieldOptions
	): void;
	
	/** Renders a text input with file suggestions storing the file path. */
	buildFileSuggestSetting(
		containerEl: HTMLElement,
		field: TextFieldOptions
	): void;
	
	/** Renders a text input with folder suggestions storing the path. */
	buildFolderSuggestSetting(
		containerEl: HTMLElement,
		field: TextFieldOptions
	): void;
	
	/** Renders a comma-separated input storing trimmed, non-empty entries. */
	buildListSetting(
		containerEl: HTMLElement,
		field: ListFieldOptions
	): void;
	
	/**
	 * Renders a comma-separated input with value suggestions drawn from a
	 * frontmatter key.
	 */
	buildListSuggestSetting(
		containerEl: HTMLElement,
		field: ListSuggestFieldOptions
	): void;
	
	/**
	 * Renders one toggle per option storing the selected options as an array.
	 */
	buildMultiSelectSetting(
		containerEl: HTMLElement,
		field: ChoiceFieldOptions
	): void;
	
	/** Renders a note picker storing one `[[basename]]` wikilink. */
	buildNoteLinkSetting(
		containerEl: HTMLElement,
		field: NoteFieldOptions
	): void;
	
	/**
	 * Renders a repeatable note picker storing an array of `[[basename]]`
	 * wikilinks.
	 */
	buildNoteListSetting(
		containerEl: HTMLElement,
		field: NoteFieldOptions
	): void;
	
	/** Renders a note picker storing the bare file basename. */
	buildNoteSuggestSetting(
		containerEl: HTMLElement,
		field: NoteFieldOptions
	): void;
	
	/**
	 * Renders the Create button.
	 * Clicking it awaits `onSubmit`,
	 * closes the modal on success,
	 * and reports a failure,
	 * staying open unless the note was written.
	 * `onSubmit` throws rather than catching.
	 */
	buildSubmitButton(containerEl: HTMLElement): void;
	
	/** Renders a plain text input that stores the entered string. */
	buildTextSetting(
		containerEl: HTMLElement,
		field: TextFieldOptions
	): void;
	
	/** Renders a text input with value suggestions from a frontmatter key. */
	buildTextSuggestSetting(
		containerEl: HTMLElement,
		field: TextSuggestFieldOptions
	): void;
	
	/** Renders a single toggle that stores a boolean. */
	buildToggleSetting(
		containerEl: HTMLElement,
		field: ToggleFieldOptions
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

/** The options of the Category field. */
export interface CategoryFieldOptions {
	/** The class that declares the vocabulary. */
	objectClass: { categoryOptions(): string[] | null };
}

/** The options of a field that offers fixed values. */
export interface ChoiceFieldOptions extends FieldOptions {
	/** The selectable values. */
	options: string[];
}

/** The options of a dropdown. */
export interface DropdownFieldOptions extends ChoiceFieldOptions {
	/** Called with the selected value after it is stored. */
	onChange?: (value: string) => void;
}

/** What every labeled field takes. */
export interface FieldOptions {
	/** The field label. */
	label: string;
	/** The key in the modal's result. */
	resultKey: string;
}

/** The options of a comma-separated field. */
export interface ListFieldOptions extends TextFieldOptions {
	/** The comma-separated initial value. */
	defaultValue?: string;
	/** The valid entries. Others are stored, with a Notice. */
	vocabulary?: string[] | null;
}

/** The options of a comma-separated field with suggestions. */
export interface ListSuggestFieldOptions extends TextSuggestFieldOptions {
	/** The comma-separated initial value. */
	defaultValue?: string;
}

/** The options of a note picker field. */
export interface NoteFieldOptions extends FieldOptions, NoteSuggestOptions {}

/** The options a note picker accepts. */
export interface NoteSuggestOptions {
	/**
	 * Accepted frontmatter `class` values.
	 * Omit or pass an empty list to accept any.
	 */
	expectedClass?: string[];
	/**
	 * Vault-root-relative folder to restrict results to.
	 * Omit to search the whole vault.
	 * Passed to `resolveFolderPath` as a seed when that is given.
	 */
	folderPath?: string;
	/** The input placeholder. */
	placeholder?: string;
	/** Computes the restriction folder from `folderPath`. */
	resolveFolderPath?: (
		app: App,
		folderPath: string | undefined
	) => string | undefined;
}

/** The options of a text input. */
export interface TextFieldOptions extends FieldOptions {
	/** The input placeholder. */
	placeholder?: string;
}

/** The options of a text input with value suggestions. */
export interface TextSuggestFieldOptions extends TextFieldOptions {
	/** The frontmatter key suggestions are drawn from. */
	frontmatterKey: string;
}

/** The options of a toggle. */
export interface ToggleFieldOptions extends FieldOptions {
	/** The initial value. */
	defaultValue?: boolean;
}