/**
 * @file The declaration of `BaseModal`, the modal
 * that collects an object's creation inputs.
 */
import type { App, Modal } from 'obsidian';
import type { CategoryGroup } from './category';
import type { BaseOptions } from './options';
import type { SchemaBlock } from './schema';

/******************************************************************************
 * Types
 *****************************************************************************/

/** The constructor of `BaseModal`. */
export type BaseModalConstructor = new <TResult extends BaseModalResult = BaseModalResult>(
	app: App,
	options: BaseModalOptions<TResult>
) => BaseModalInstance<TResult>;

/** The values every modal collects. */
export type BaseModalResult = ModalResult<BaseOptions>;

/** The keys of `T` whose values are of type `V`. */
export type KeysOfType<T, V> = {
	[K in keyof T]-?: T[K] extends V ? K : never;
}[keyof T] & string;

/** The result of a modal that collects the options of a class. */
export type ModalResult<TOptions extends BaseOptions> = Required<Omit<TOptions, 'folder' | 'schema'>>;

/******************************************************************************
 * Interfaces
 *****************************************************************************/

/** The members of a `BaseModal` instance. */
export interface BaseModalInstance<TResult extends BaseModalResult = BaseModalResult>
	extends Modal
{

	/** Called with the result object when the Create button is clicked. */
	readonly onSubmit: (result: TResult) => void | Promise<void>;

	/** The values collected so far. */
	readonly result: TResult;

	/** Renders the Category field from the class's category vocabulary. */
	buildCategorySetting(containerEl: HTMLElement, field: CategoryFieldOptions): void;
	
	/** Renders the Context field as a vault-wide note-list picker. */
	buildContextSetting(containerEl: HTMLElement): void;
	
	/**
	 * Renders a native date picker storing `YYYY-MM-DD`, or an empty string.
	 */
	buildDateSetting(
		containerEl: HTMLElement,
		field: FieldOptions<KeysOfType<TResult, string>>
	): void;
	
	/** Renders a pick-one dropdown storing the selection as a string array. */
	buildDropdownArraySetting(
		containerEl: HTMLElement,
		field: ChoiceFieldOptions<KeysOfType<TResult, string[]>>
	): void;
	
	/** Renders a pick-one dropdown that stores the selected string. */
	buildDropdownSetting(
		containerEl: HTMLElement,
		field: DropdownFieldOptions<KeysOfType<TResult, string>>
	): void;
	
	/** Renders a text input with file suggestions storing the file path. */
	buildFileSuggestSetting(
		containerEl: HTMLElement,
		field: TextFieldOptions<KeysOfType<TResult, string>>
	): void;
	
	/** Renders a text input with folder suggestions storing the path. */
	buildFolderSuggestSetting(
		containerEl: HTMLElement,
		field: TextFieldOptions<KeysOfType<TResult, string>>
	): void;
	
	/** Renders a comma-separated input storing trimmed, non-empty entries. */
	buildListSetting(
		containerEl: HTMLElement,
		field: ListFieldOptions<KeysOfType<TResult, string[]>>
	): void;
	
	/**
	 * Renders a comma-separated input with value suggestions drawn from a
	 * frontmatter key.
	 */
	buildListSuggestSetting(
		containerEl: HTMLElement,
		field: ListSuggestFieldOptions<KeysOfType<TResult, string[]>>
	): void;
	
	/**
	 * Renders one toggle per option storing the selected options as an array.
	 */
	buildMultiSelectSetting(
		containerEl: HTMLElement,
		field: ChoiceFieldOptions<KeysOfType<TResult, string[]>>
	): void;
	
	/** Renders a note picker storing one `[[basename]]` wikilink. */
	buildNoteLinkSetting(
		containerEl: HTMLElement,
		field: NoteFieldOptions<KeysOfType<TResult, string>>
	): void;
	
	/**
	 * Renders a repeatable note picker storing an array of `[[basename]]`
	 * wikilinks.
	 */
	buildNoteListSetting(
		containerEl: HTMLElement,
		field: NoteFieldOptions<KeysOfType<TResult, string[]>>
	): void;
	
	/** Renders a note picker storing the bare file basename. */
	buildNoteSuggestSetting(
		containerEl: HTMLElement,
		field: NoteFieldOptions<KeysOfType<TResult, string>>
	): void;
	
	/** Renders the fields a schema block adds, into `result.schemaFields`. */
	buildSchemaFields(containerEl: HTMLElement, field: SchemaFieldsOptions): void;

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
		field: TextFieldOptions<KeysOfType<TResult, string>>
	): void;
	
	/** Renders a text input with value suggestions from a frontmatter key. */
	buildTextSuggestSetting(
		containerEl: HTMLElement,
		field: TextSuggestFieldOptions<KeysOfType<TResult, string>>
	): void;
	
	/** Renders a single toggle that stores a boolean. */
	buildToggleSetting(
		containerEl: HTMLElement,
		field: ToggleFieldOptions<KeysOfType<TResult, boolean>>
	): void;
	
	/** Empties the modal content. */
	onClose(): void;
	
	/** Renders the shared Affiliations, Context, and Tags fields. */
	onOpen(): void;
}

/** What the `BaseModal` constructor takes beside the app. */
export interface BaseModalOptions<TResult extends BaseModalResult> {
	/** Called with the result object when the Create button is clicked. */
	onSubmit: (result: TResult) => void | Promise<void>;
	/** The result object, holding a default for every key. */
	result: TResult;
}

/** The options of the Category field. */
export interface CategoryFieldOptions {
	/** The class that declares the vocabulary. */
	objectClass: { categoryOptions(): CategoryGroup[] | null };
	/** Values added to the class's closed vocabulary. */
	additions?: string[];
	/** Values of `class` whose notes an open vocabulary draws from. */
	expectedClass?: string[];
}

/** The options of a field that offers fixed values. */
export interface ChoiceFieldOptions<TKey extends string = string> extends FieldOptions<TKey> {
	/** The selectable values. */
	options: string[];
}

/** The options of a dropdown. */
export interface DropdownFieldOptions<TKey extends string = string>
	extends ChoiceFieldOptions<TKey> {
	/** Called with the selected value after it is stored. */
	onChange?: (value: string) => void;
}

/** What every labeled field takes. */
export interface FieldOptions<TKey extends string = string> {
	/** The field label. */
	label: string;
	/** The key in the modal's result. */
	resultKey: TKey;
}

/** The options of a comma-separated field. */
export interface ListFieldOptions<TKey extends string = string> extends TextFieldOptions<TKey> {
	/** The comma-separated initial value. */
	defaultValue?: string;
	/** The valid entries. Others are stored, with a Notice. */
	vocabulary?: string[] | null;
}

/** The options of a comma-separated field with suggestions. */
export interface ListSuggestFieldOptions<TKey extends string = string>
	extends TextSuggestFieldOptions<TKey> {
	/** Values of `class` whose notes the suggestions come from. */
	expectedClass?: string[];
	/** The comma-separated initial value. */
	defaultValue?: string;
}

/** The options of a note picker field. */
export interface NoteFieldOptions<TKey extends string = string>
	extends FieldOptions<TKey>, NoteSuggestOptions {}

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
	resolveFolderPath?: (app: App, folderPath: string | undefined) => string | undefined;
}

/** The options of the schema fields. */
export interface SchemaFieldsOptions {
	/** The names of the class layout, which the schema does not add. */
	base: string[];
	schema: SchemaBlock | undefined;
}

/** The options of a text input. */
export interface TextFieldOptions<TKey extends string = string> extends FieldOptions<TKey> {
	/** The input placeholder. */
	placeholder?: string;
}

/** The options of a text input with value suggestions. */
export interface TextSuggestFieldOptions<TKey extends string = string>
	extends TextFieldOptions<TKey> {
	/** The frontmatter key suggestions are drawn from. */
	frontmatterKey: string;
}

/** The options of a toggle. */
export interface ToggleFieldOptions<TKey extends string = string> extends FieldOptions<TKey> {
	/** The initial value. */
	defaultValue?: boolean;
}