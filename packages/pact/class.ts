/**
 * @file The types of the instance side and the
 * static side of a class built on Mechanician.
 */
import type { App, TFile } from 'obsidian';
import type { AccessionRule } from './accession';
import type { CategoryGroup } from './category';
import type { FrontmatterValue } from './frontmatter';
import type { FieldLayoutEntry } from './layout';
import type { SchemaBlock } from './schema';

/** What the engine reads from a note object. */
export interface ClassInstance {
	readonly filename: string;
	readonly folder: string;
	readonly schema?: SchemaBlock;
	readonly schemaFields?: Record<string, FrontmatterValue>;
	/** Returns the value written for a layout key. */
	fieldValue(key: string): FrontmatterValue | undefined;
	/** Returns the markdown body below the frontmatter. */
	getBody(): string;
	/** Runs after the note is written and Accession has been applied. */
	postCreate?(file: TFile): Promise<void>;
}

/** What the registry and the engine read from a class constructor. */
export interface ClassStatic {
	/** Constructs an instance from the app and an options object. */
	new (app: App, options: never): ClassInstance;
	readonly classValue: string;
	/**
	 * Returns the closed category vocabulary as groups,
	 * or `null` when there is none.
	 */
	categoryOptions(): CategoryGroup[] | null;
	/** Returns the frontmatter order without constructing an instance. */
	fieldLayout(): FieldLayoutEntry[];
	/** Resolves the folder a note is created in. */
	resolveFolder(app: App): Promise<string>;
	/** Returns the Accession rules. Absent is equivalent to an empty list. */
	accessionRules?(): AccessionRule[];
}