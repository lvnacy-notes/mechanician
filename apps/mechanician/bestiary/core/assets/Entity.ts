/** @file The abstract base class of every referenceable thing. */
import type { App } from 'obsidian';
import type {
	EntityInstance,
	EntityOptions,
	FieldLayoutEntry,
	FrontmatterValue
} from '@lvnacy/mechanician-pact';
import { BaseClass } from './BaseClass';
import { affiliationsTable, linkingTable } from '../jigs/entity-tables';

/**
 * A thing other notes point to. Supplies the shared fields, the frontmatter
 * order, and the body composition of every Entity leaf.
 */
export abstract class Entity extends BaseClass implements EntityInstance {
	readonly aliases: string[];
	readonly related: string[];
	readonly source: string[];

	/**
	 * Stores the app and the note's options.
	 * @param app The Obsidian app.
	 * @param options The note's options.
	 */
	constructor(app: App, options: EntityOptions) {
		super(app, options);
		this.aliases = options.aliases ?? [];
		this.related = options.related ?? [];
		this.source = options.source ?? [];
	}

	/**
	 * Returns the shared keys around the leaf class's keys.
	 * @returns The layout.
	 */
	static override fieldLayout(): FieldLayoutEntry[] {
		return [
			'class',
			'category',
			'affiliations',
			'aliases',
			'created',
			'modified',
			...this.leafFields(),
			'source',
			'related',
			'context',
			'tags'
		].map((key) => ({ key }));
	}

	/**
	 * Returns the value for a layout key.
	 * @param key The layout key.
	 * @returns The value.
	 */
	override fieldValue(key: string): FrontmatterValue | undefined {
		switch (key) {
			case 'aliases':
				return this.aliases;
			case 'related':
				return this.related;
			case 'source':
				return this.source;
			default:
				return super.fieldValue(key);
		}
	}

	/**
	 * Joins the body sections, dropping the empty ones.
	 * @returns The body.
	 */
	override getBody(): string {
		return [
			this.getBodyIntroduction(),
			this.getBodyDashboard(),
			this.getBodyHistory(),
			this.getBodyAccessory(),
			this.getBodyFreeform()
		].filter(Boolean).join('\n\n');
	}

	/**
	 * Returns the leaf tables. Empty by default.
	 * @returns The section.
	 */
	getBodyAccessory(): string {
		return '';
	}

	/**
	 * Returns the `source`, `related`, and `affiliations` tables.
	 * @returns The section.
	 */
	getBodyDashboard(): string {
		return [
			'## Dashboard',
			'### Source',
			linkingTable({
				columns: [
					'class AS Class',
					'category AS Category',
					'aliases AS Aliases',
					'affiliations AS Affiliations'
				],
				field: 'source',
				sort: ['class ASC', 'file.name ASC']
			}),
			'### Related',
			linkingTable({
				columns: [
					'class AS Class',
					'category AS Category',
					'aliases AS Aliases',
					'affiliations AS Affiliations'
				],
				field: 'related',
				sort: ['class ASC', 'file.name ASC']
			}),
			'### Affiliations',
			affiliationsTable()
		].join('\n\n');
	}

	/**
	 * Returns the closing notes section.
	 * @returns The section.
	 */
	getBodyFreeform(): string {
		return '## notes\n\n';
	}

	/**
	 * Returns the empty history section.
	 * @returns The section.
	 */
	getBodyHistory(): string {
		return '## History\n\n';
	}

	/**
	 * Returns the empty summary section.
	 * @returns The section.
	 */
	getBodyIntroduction(): string {
		return '## Summary\n\n';
	}

	/**
	 * Returns the layout keys between `modified` and `source`. Empty by
	 * default.
	 * @returns The keys.
	 */
	static leafFields(): string[] {
		return [];
	}
}