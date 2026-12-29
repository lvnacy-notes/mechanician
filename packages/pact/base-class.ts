/**
 * @file The declaration of `BaseClass`, the abstract class every Apparatus
 * object class extends.
 */
import type { App, TFile } from 'obsidian';
import type { AccessionRule } from './accession';
import type { CategoryGroup } from './category';
import type { ClassInstance } from './class';
import type { FrontmatterValue } from './frontmatter';
import type { FieldLayoutEntry } from './layout';
import type { BaseOptions } from './options';

/**
 * The constructor and static members of `BaseClass`. Extend it from a class
 * expression reached through the plugin API.
 */
export type BaseClassConstructor = (abstract new (
	app: App,
	options: BaseOptions
) => BaseClassInstance) & BaseClassStatic;

/** The members of a `BaseClass` instance. */
export interface BaseClassInstance extends ClassInstance {
	readonly affiliations: string[];
	readonly app: App;
	readonly category: string[];
	readonly context: string[];
	readonly filename: string;
	readonly folder: string;
	/** Vault path of the note: `<folder>/<filename>.md`. */
	readonly path: string;
	readonly tags: string[];
	/** Creates the note through the engine and returns it. */
	create(): Promise<TFile>;
	/**
	 * Returns the value for a layout key. Throws for a key the class does not
	 * know.
	 */
	fieldValue(key: string): FrontmatterValue | undefined;
	/** Returns the markdown body below the frontmatter. */
	getBody(): string;
	/** Runs after the note is written and Accession has been applied. */
	postCreate(file: TFile): Promise<void>;
}

/** The static members of `BaseClass`. */
export interface BaseClassStatic {
	/** Value written to the `class` frontmatter field. */
	classValue: string;
	/** Returns the class's Accession rules. */
	accessionRules(): AccessionRule[];
	/** Returns the class's category groups, or `null`. */
	categoryOptions(): CategoryGroup[] | null;
	/** Returns the frontmatter order. */
	fieldLayout(): FieldLayoutEntry[];
	/**
	 * Returns the first of a note's `affiliations` that starts with one of the
	 * prefixes, or `undefined`.
	 */
	findIdentityAffiliation(app: App, options: AffiliationsPrefix): string | undefined;
	/** Returns the destination folder path. */
	resolveFolder(app: App): Promise<string>;
}

export interface AffiliationsPrefix {
	file: TFile;
	prefixes: string[];
}