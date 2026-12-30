/** @file The note of a timeline. */
import type { App } from 'obsidian';
import type {
	CategoryGroup,
	FrontmatterValue,
	TimelineInstance,
	TimelineOptions
} from '@lvnacy/mechanician-pact';
import { Entity } from './Entity';
import { pairedTables } from '../jigs/entity-tables';

/** A note recording a timeline. */
export class Timeline extends Entity implements TimelineInstance {
	/** Value written to the `class` frontmatter field. */
	static override classValue = 'timeline';

	readonly dateEnd: string;
	readonly dateStart: string;

	/**
	 * Stores the note's options.
	 * @param app The Obsidian app.
	 * @param options The note's options.
	 */
	constructor(app: App, options: TimelineOptions) {
		super(app, options);
		this.dateEnd = options.dateEnd ?? '';
		this.dateStart = options.dateStart ?? '';
	}

	/**
	 * Returns the class's category vocabulary.
	 * @returns The groups.
	 */
	static override categoryOptions(): CategoryGroup[] {
		return [];
	}

	/**
	 * Returns the value for a layout key.
	 * @param key The layout key.
	 * @returns The value.
	 */
	override fieldValue(key: string): FrontmatterValue | undefined {
		switch (key) {
			case 'date-end':
				return this.dateEnd;
			case 'date-start':
				return this.dateStart;
			case 'events':
				return [];
			default:
				return super.fieldValue(key);
		}
	}

	/**
	 * Returns the events tables.
	 * @returns The section.
	 */
	override getBodyAccessory(): string {
		return pairedTables({
			columns: [
				'date-start AS Start',
				'date-end AS End',
				'category AS Category',
				'places AS Places',
				'participants AS Participants'
			],
			counterpart: 'timeline',
			field: 'events',
			sort: ['date-start ASC', 'file.name ASC']
		});
	}

	/**
	 * Returns the layout keys between `modified` and `source`.
	 * @returns The keys.
	 */
	static override leafFields(): string[] {
		return [
			'date-start',
			'date-end',
			'events'
		];
	}
}