/** @file The types of the API the plugin serves. */
import type {
	App,
	TFile
} from 'obsidian';
import type {
	AccessionResult,
	AccessionRule
} from './accession';
import type {
	BaseClassConstructor,
	BaseClassInstance
} from './base-class';
import type { BaseModalConstructor } from './base-modal';
import type {
	ClassInstance,
	ClassStatic
} from './class';
import type {
	ArchiveConstructor,
	FileSuggestConstructor,
	FolderSuggestConstructor,
	ImageConstructor,
	ImageModalConstructor,
	NoteSuggestConstructor,
	ValueSuggestConstructor
} from './core';
import type { FrontmatterValue } from './frontmatter';

/** The classes and functions the plugin serves at `api.v1.core`. */
export interface CoreApi {
	Archive: ArchiveConstructor;
	BaseClass: BaseClassConstructor;
	BaseModal: BaseModalConstructor;
	FileSuggest: FileSuggestConstructor;
	FolderSuggest: FolderSuggestConstructor;
	Image: ImageConstructor;
	ImageModal: ImageModalConstructor;
	NoteSuggest: NoteSuggestConstructor;
	ValueSuggest: ValueSuggestConstructor;
	/** Builds a `---`-delimited frontmatter block. */
	buildFrontmatterBlock(fields: Record<string, FrontmatterValue | undefined>): string;
	/** Returns whether a frontmatter `class` value is accepted. */
	matchesExpectedClass(
		expectedClass: string[] | undefined,
		actual: unknown
	): boolean;
	/** Logs the error to the console and shows one Notice. */
	reportError(context: string, error: unknown): void;
	/** Resolves a wikilink to its note. Throws when it does not resolve. */
	resolveNoteFile(
		app: App,
		sourcePath: string,
		rawLink: string
	): TFile;
	/** Throws when `expectedClass` is defined but is not a list of strings. */
	validateExpectedClass(
		expectedClass: unknown,
		controlName: string
	): void;
}

/** What creating a note produced. */
export interface CreateResult {
	file: TFile;
	accession: AccessionResult;
}

/** The engine functions served on the plugin API. */
export interface EngineApi {
	/** Creates a note from an instance of a class extending `BaseClass`. */
	createNote(instance: BaseClassInstance): Promise<CreateResult>;
	/** Plans and applies a rule list for a note that already exists. */
	runAccession(
		source: ClassInstance,
		rules: AccessionRule[]
	): Promise<AccessionResult>;
}

/** The API the plugin serves, by version. */
export interface MechanicianApi {
	v1: MechanicianApiV1;
}

/** The surface served at `api.v1` on the plugin. */
export interface MechanicianApiV1 {
	core: CoreApi;
	engine: EngineApi;
	registry: RegistryApi;
}

/** The registry functions served on the plugin API. */
export interface RegistryApi {
	/**
	 * Claims the class's `class` value. Throws when the class
	 * does not satisfy the contract or the value is claimed.
	 */
	register(cls: ClassStatic): void;
	has(classValue: string): boolean;
	list(): string[];
}