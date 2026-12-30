/** @file The abstract base class of entities that can belong to others. */
import type { App } from 'obsidian';
import type {
	AccessionRule,
	ConstituentInstance,
	ConstituentOptions,
	FrontmatterValue
} from '@lvnacy/mechanician-pact';
import { Entity } from './Entity';
import { link } from '../../../rulebook';

/**
 * An entity that can belong to another, or have one belonging to it. Supplies
 * values for the relationship keys. Each leaf places the keys it uses.
 */
export abstract class Constituent extends Entity implements ConstituentInstance {
	readonly founder: string[];
	readonly partOf: string[];
	readonly possessions: string[];

	/**
	 * Stores the app and the note's options.
	 * @param app The Obsidian app.
	 * @param options The note's options.
	 */
	constructor(app: App, options: ConstituentOptions) {
		super(app, options);
		this.founder = options.founder ?? [];
		this.partOf = options.partOf ?? [];
		this.possessions = options.possessions ?? [];
	}

	/**
	 * Returns the parent's Accession rules and the membership rule.
	 * @returns The rules.
	 */
	static override accessionRules(): AccessionRule[] {
		return [
			...super.accessionRules(),
			link({
				from: ['part-of'],
				into: 'membership',
				strict: true,
				targetClass: ['organization', 'belief-system']
			})
		];
	}

	/**
	 * Returns the value for a layout key. The keys filled only by Accession
	 * start empty.
	 * @param key The layout key.
	 * @returns The value.
	 */
	override fieldValue(key: string): FrontmatterValue | undefined {
		switch (key) {
			case 'events':
			case 'founded':
			case 'membership':
				return [];
			case 'founder':
				return this.founder;
			case 'part-of':
				return this.partOf;
			case 'possessions':
				return this.possessions;
			default:
				return super.fieldValue(key);
		}
	}
}