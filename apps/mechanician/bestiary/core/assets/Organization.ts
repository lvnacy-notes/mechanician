/** @file The note of an organization. */
import type { AccessionRule, CategoryGroup } from '@lvnacy/mechanician-pact';
import { Constituent } from './Constituent';
import {
	foundedTables,
	membershipTables,
	possessionTables
} from '../jigs/entity-tables';
import { claim, link } from '../../../rulebook';

/** A note recording an organization. */
export class Organization extends Constituent {
	/** Value written to the `class` frontmatter field. */
	static override classValue = 'organization';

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
			}),
			claim({
				from: ['possessions'],
				into: 'possessor',
				recordIn: 'former-possessors',
				releaseFrom: 'possessions',
				strict: false,
				targetClass: ['artifact']
			})
		];
	}

	/**
	 * Returns the class's category vocabulary.
	 * @returns The groups.
	 */
	static override categoryOptions(): CategoryGroup[] {
		return [{
			values: [
				'family',
				'faction',
				'political-party',
				'guild'
			]
		}];
	}

	/**
	 * Returns the membership, founded, and possessions tables.
	 * @returns The section.
	 */
	override getBodyAccessory(): string {
		return [
			membershipTables(),
			foundedTables(),
			possessionTables()
		].join('\n\n');
	}

	/**
	 * Returns the layout keys between `modified` and `source`.
	 * @returns The keys.
	 */
	static override leafFields(): string[] {
		return [
			'membership',
			'part-of',
			'founder',
			'founded',
			'possessions',
			'events'
		];
	}
}