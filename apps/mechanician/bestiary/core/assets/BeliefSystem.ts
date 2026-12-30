/** @file The note of a belief system. */
import type { App } from 'obsidian';
import type {
	AccessionRule,
	BeliefSystemInstance,
	BeliefSystemOptions,
	CategoryGroup,
	FrontmatterValue
} from '@lvnacy/mechanician-pact';
import { Constituent } from './Constituent';
import { foundedTables, membershipTables } from '../jigs/entity-tables';
import { assertLinkResolves } from '../../../engine';
import { link } from '../../../rulebook';

/** A note recording a belief system. */
export class BeliefSystem extends Constituent implements BeliefSystemInstance {
	/** Value written to the `class` frontmatter field. */
	static override classValue = 'belief-system';

	readonly dateEnd: string;
	readonly dateStart: string;
	readonly region: string;

	/**
	 * Stores the note's options. Throws when `region` is a wikilink naming
	 * no note.
	 * @param app The Obsidian app.
	 * @param options The note's options.
	 */
	constructor(app: App, options: BeliefSystemOptions) {
		super(app, options);
		this.dateEnd = options.dateEnd ?? '';
		this.dateStart = options.dateStart ?? '';
		this.region = options.region ?? '';
		assertLinkResolves(
			app,
			this.path,
			this.region
		);
	}

	/**
	 * Returns the parent's Accession rules and this class's.
	 * @returns The rules.
	 */
	static override accessionRules(): AccessionRule[] {
		return [
			...super.accessionRules(),
			link({
				from: ['founder'],
				into: 'founded',
				strict: false,
				targetClass: [
					'person',
					'organization',
					'belief-system'
				]
			})
		];
	}

	/**
	 * Returns the class's category vocabulary.
	 * @returns The groups.
	 */
	static override categoryOptions(): CategoryGroup[] {
		return [
			{ pickOne: true, values: ['political', 'religious'] },
			{
				pickOne: true,
				requires: 'political',
				values: [
					'first-party',
					'third-party',
					'independent'
				]
			},
			{
				pickOne: true,
				requires: 'religious',
				values: [
					'mainstream',
					'denomination',
					'cult',
					'individual'
				]
			},
			{
				values: [
					'benevolent',
					'benevolent-neutral',
					'neutral',
					'neutral-malevolent',
					'malevolent'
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
			case 'region':
				return this.region;
			default:
				return super.fieldValue(key);
		}
	}

	/**
	 * Returns the doctrine section and the membership and founded tables.
	 * @returns The section.
	 */
	override getBodyAccessory(): string {
		return [
			'## Doctrine\n\n',
			membershipTables(),
			foundedTables()
		].join('\n\n');
	}

	/**
	 * Returns the layout keys between `modified` and `source`.
	 * @returns The keys.
	 */
	static override leafFields(): string[] {
		return [
			'date-start',
			'date-end',
			'region',
			'membership',
			'part-of',
			'founder',
			'founded'
		];
	}
}