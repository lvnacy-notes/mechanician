/** @file The abstract base class of every Apparatus object class. */
import type { App, TFile } from 'obsidian';
import type {
	AccessionRule,
	AffiliationsPrefix,
	BaseClassInstance,
	BaseOptions,
	CategoryGroup,
	FieldLayoutEntry,
	FrontmatterValue,
	SchemaBlock
} from '@lvnacy/mechanician-pact';
import {
	ClassRegistry,
	createNote,
	notePath,
	readFrontmatter,
	toLinkList
} from '../../../engine';

/**
 * Abstract base class for all Apparatus object classes. Supplies the shared
 * fields and creates the note through the engine.
 */
export abstract class BaseClass implements BaseClassInstance {
	/** Value written to the `class` frontmatter field. Set by each subclass. */
	static classValue = '';
	/** The registry notes are created against. Set by the runtime. */
	static registry = new ClassRegistry();

	readonly app: App;
	readonly folder: string;
	readonly filename: string;
	readonly category: string[];
	readonly affiliations: string[];
	readonly context: string[];
	readonly tags: string[];
	readonly schema: SchemaBlock | undefined;
	readonly schemaFields: Record<string, FrontmatterValue>;

	/**
	 * Stores the app and the note's options. Throws
	 * when `app` or `options.filename` is missing.
	 * @param app The Obsidian app.
	 * @param options The note's options.
	 */
	constructor(app: App, options: BaseOptions) {
		if (!app) {
			throw new Error('BaseClass requires an Obsidian app instance.');
		}
		if (!options.filename) {
			throw new Error('BaseClass requires a filename.');
		}

		this.app = app;
		this.folder = options.folder ?? '';
		this.filename = options.filename;
		this.category = options.category ?? [];
		this.affiliations = options.affiliations ?? [];
		this.context = options.context ?? [];
		this.tags = options.tags ?? [];
		this.schema = options.schema;
		this.schemaFields = options.schemaFields ?? {};
	}

	/**
	 * Returns the class's Accession rules. Override
	 * in subclasses that have relational fields.
	 * @returns An empty list.
	 */
	static accessionRules(): AccessionRule[] {
		return [];
	}

	/**
	 * Returns the class's valid category strings,
	 * or `null` when it has no fixed vocabulary.
	 * @returns The category strings, or `null`.
	 */
	static categoryOptions(): CategoryGroup[] | null {
		return null;
	}

	/**
	 * Creates the note through the engine.
	 * @returns The created note.
	 */
	async create(): Promise<TFile> {
		const { file } = await createNote(
			this.app,
			this,
			BaseClass.registry
		);
		return file;
	}

	/**
	 * Returns the frontmatter order. Override to add
	 * class-specific keys around the base keys.
	 * @returns The layout.
	 */
	static fieldLayout(): FieldLayoutEntry[] {
		return [
			'class',
			'category',
			'affiliations',
			'created',
			'modified',
			'context',
			'tags'
		].map((key) => ({ key }));
	}

	/**
	 * Returns the value for a layout key. A subclass overrides
	 * this to supply its own keys and calls `super` for the rest.
	 * Throws for a key this class does not know.
	 * @param key The layout key.
	 * @returns The value.
	 */
	fieldValue(key: string): FrontmatterValue | undefined {
		switch (key) {
			case 'class':
				return (this.constructor as typeof BaseClass).classValue;
			case 'category':
				return this.category;
			case 'affiliations':
				return this.affiliations;
			case 'created':
				return today();
			case 'modified':
				return '';
			case 'context':
				return this.context;
			case 'tags':
				return this.tags;
			default:
				throw new Error(`${ this.constructor.name } has no value for the layout key "${ key }".`);
		}
	}

	/**
	 * Returns the first of a note's `affiliations` that starts with one of the
	 * prefixes, so a referencing note can copy the value exactly.
	 * @param app The Obsidian app.
	 * @param options The note to read and accepted prefixes.
	 * @returns The affiliation, or `undefined` when none matches.
	 */
	static findIdentityAffiliation(
		app: App,
		{ file, prefixes }: AffiliationsPrefix
	): string | undefined {
		const { affiliations } = readFrontmatter(app, file);
		return toLinkList(affiliations)
			.find((value) => prefixes.some((prefix) => value.startsWith(prefix)));
	}

	/**
	 * Returns the markdown body below the frontmatter. Override in subclasses.
	 * @returns The body.
	 */
	getBody(): string {
		return '';
	}

	/**
	 * Vault path of the note: `<folder>/<filename>.md`.
	 * @returns The path.
	 */
	get path(): string {
		return notePath(this);
	}

	/**
	 * Runs after the note is written and Accession
	 * has been applied. No-op by default.
	 * @param _file The created note.
	 * @returns A resolved promise.
	 */
	postCreate(_file: TFile): Promise<void> {
		return Promise.resolve();
	}

	/**
	 * Returns the destination folder path: the active file's parent folder,
	 * or `''` when there is none. Override to change the strategy.
	 * @param app The Obsidian app.
	 * @returns The folder path.
	 */
	static resolveFolder(app: App): Promise<string> {
		return Promise.resolve(app.workspace.getActiveFile()?.parent?.path ?? '');
	}
}

/**
 * Formats the current local date as `YYYY-MM-DD`.
 * @returns The date.
 */
function today(): string {
	const now = new Date();
	const month = String(now.getMonth() + 1).padStart(2, '0');
	const day = String(now.getDate()).padStart(2, '0');
	return `${ now.getFullYear() }-${ month }-${ day }`;
}