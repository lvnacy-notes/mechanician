/** @file The constructor options every class accepts. */
import type { FrontmatterValue } from './frontmatter';
import type { SchemaBlock } from './schema';

/** The options an Archive note accepts. */
export interface ArchiveOptions extends BaseOptions {
	/** The tag scoping the module's notes, merged into `tags`. */
	moduleTag?: string;
}

/** Constructor options every class accepts. */
export interface BaseOptions {
	filename: string;
	folder?: string;
	category?: string[];
	affiliations?: string[];
	context?: string[];
	tags?: string[];
	/** The resolved schema block of the class. */
	schema?: SchemaBlock;
	/** The values of the fields the schema adds. */
	schemaFields?: Record<string, FrontmatterValue>;
}

/** The options an Image note accepts. */
export interface ImageOptions extends BaseOptions {
	/** The vault path of the image file. */
	imageVaultPath?: string;
	/** The provenance of the image. */
	source?: string;
	attribution?: string;
	license?: string;
	altText?: string;
	caption?: string;
}