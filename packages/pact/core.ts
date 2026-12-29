/** @file The declarations of the Core classes, controls, and helpers. */
import type {
	AbstractInputSuggest,
	App,
	TFile
} from 'obsidian';
import type { BaseClassInstance, BaseClassStatic } from './base-class';
import type {
	BaseModalInstance,
	ModalResult,
	NoteSuggestOptions
} from './base-modal';
import type { ArchiveOptions, ImageOptions } from './options';

/******************************************************************************
 * Types
 *****************************************************************************/

/** The constructor and static members of `Archive`. */
export type ArchiveConstructor = (new (
	app: App,
	options: ArchiveOptions
) => ArchiveInstance) & BaseClassStatic;

/** The constructor of `CategorySuggest`. */
export type CategorySuggestConstructor = new (
	app: App,
	inputEl: HTMLInputElement,
	offered: () => string[]
) => SuggestInstance<string>;

/** The constructor of `FileSuggest`. */
export type FileSuggestConstructor = new (
	app: App,
	inputEl: HTMLInputElement
) => SuggestInstance<TFile>;

/** The constructor of `FolderSuggest`. */
export type FolderSuggestConstructor = new (
	app: App,
	inputEl: HTMLInputElement
) => SuggestInstance<string>;

/** The constructor and static members of `Image`. */
export type ImageConstructor = (new (
	app: App,
	options: ImageOptions
) => ImageInstance) & BaseClassStatic;

/** The constructor of `ImageModal`. */
export type ImageModalConstructor = new (
	app: App,
	onSubmit: (result: ImageModalResult) => void | Promise<void>
) => BaseModalInstance<ImageModalResult>;

/** The values the Image modal collects. */
export type ImageModalResult = ModalResult<ImageOptions>;

/** The constructor of `NoteSuggest`. */
export type NoteSuggestConstructor = new (
	app: App,
	inputEl: HTMLInputElement,
	options?: NoteSuggestOptions
) => SuggestInstance<TFile>;

/** The constructor of `ValueSuggest`. */
export type ValueSuggestConstructor =
	new (options: ValueSuggestOptions) => SuggestInstance<string>;

/******************************************************************************
 * Interfaces
 *****************************************************************************/

/** One DataviewJS check of an Archive overview. */
export interface ArchiveCheck {
	/** The check's heading. */
	label: string;
	/** The DataviewJS source, without a fence. */
	script: string;
}

/** The members of an `Archive` instance. */
export interface ArchiveInstance extends BaseClassInstance {
	readonly moduleTag: string;
	integrityChecks(): ArchiveCheck[];
	integritySectionTitle(): string;
	snapshotChecks(): ArchiveCheck[];
	snapshotSectionTitle(): string | null;
}

/** The members of an `Image` instance. */
export interface ImageInstance extends BaseClassInstance {
	readonly altText: string;
	readonly attribution: string;
	readonly caption: string;
	readonly imageVaultPath: string;
	readonly license: string;
	readonly source: string;
}

/** The members of an input suggest control. */
export interface SuggestInstance<T> extends AbstractInputSuggest<T> {
	/** Called with the selection. The caller assigns it. */
	onSelectCb: (value: T) => void;
}

/** The options a value suggest control accepts. */
export interface ValueSuggestOptions {
	app: App;
	/** Accepted frontmatter `class` values. */
	expectedClass?: string[];
	frontmatterKey: string;
	inputEl: HTMLInputElement;
	/**
	 * `single` completes the whole field;
	 * `list` completes the fragment after the last comma.
	 */
	mode?: 'single' | 'list';
}