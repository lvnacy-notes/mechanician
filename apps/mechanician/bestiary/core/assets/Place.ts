/** @file The note of a place. */
import type { CategoryGroup } from '@lvnacy/mechanician-pact';
import { Entity } from './Entity';

/** A note recording a place. */
export class Place extends Entity {
	/** Value written to the `class` frontmatter field. */
	static override classValue = 'place';

	/**
	 * Returns the class's category vocabulary.
	 * @returns The groups.
	 */
	static override categoryOptions(): CategoryGroup[] {
		return [{
			pickOne: true,
			values: [
				'region',
				'settlement',
				'landmark',
				'structure'
			]
		}];
	}
}