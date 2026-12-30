/** @file The note of an event. */
import type { App } from 'obsidian';
import type {
	AccessionRule,
	CategoryGroup,
	EventInstance,
	EventOptions,
	FrontmatterValue
} from '@lvnacy/mechanician-pact';
import { Entity } from './Entity';
import { link } from '../../../rulebook';

/** A note recording an event. */
export class Event extends Entity implements EventInstance {
	/** Value written to the `class` frontmatter field. */
	static override classValue = 'event';

	readonly dateEnd: string;
	readonly dateStart: string;
	readonly participants: string[];
	readonly places: string[];
	readonly timeline: string;

	/**
	 * Stores the note's options.
	 * @param app The Obsidian app.
	 * @param options The note's options.
	 */
	constructor(app: App, options: EventOptions) {
		super(app, options);
		this.dateEnd = options.dateEnd ?? '';
		this.dateStart = options.dateStart ?? '';
		this.participants = options.participants ?? [];
		this.places = options.places ?? [];
		this.timeline = options.timeline ?? '';
	}

	/**
	 * Returns the parent's Accession rules and this class's.
	 * @returns The rules.
	 */
	static override accessionRules(): AccessionRule[] {
		return [
			...super.accessionRules(),
			link({
				from: ['participants'],
				into: 'events',
				strict: false,
				targetClass: ['person', 'organization']
			}),
			link({
				from: ['timeline'],
				into: 'events',
				strict: false,
				targetClass: ['timeline']
			})
		];
	}

	/**
	 * Returns the class's category vocabulary.
	 * @returns The groups.
	 */
	static override categoryOptions(): CategoryGroup[] {
		return [
			{
				values: [
					'personal',
					'local',
					'regional',
					'world-historic'
				]
			},
			{
				values: [
					'war',
					'disaster',
					'political',
					'discovery',
					'ritual'
				]
			}
		];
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
			case 'participants':
				return this.participants;
			case 'places':
				return this.places;
			case 'timeline':
				return this.timeline;
			default:
				return super.fieldValue(key);
		}
	}

	/**
	 * Returns the layout keys between `modified` and `source`.
	 * @returns The keys.
	 */
	static override leafFields(): string[] {
		return [
			'date-start',
			'date-end',
			'timeline',
			'places',
			'participants'
		];
	}
}