/** @file The abstract modal of the Constituent leaves. */
import type { ConstituentModalResult } from '@lvnacy/mechanician-pact';
import { EntityModal, entityModalResult } from './EntityModal';

/** The values every Constituent modal collects. */
type Result = ConstituentModalResult;

/** Modal that adds the relationship pickers of a Constituent. */
export abstract class ConstituentModal<TResult extends Result = Result>
	extends EntityModal<TResult> {
	/**
	 * Renders the `founder` picker.
	 * @param containerEl The element the field renders into.
	 */
	buildFounderSetting(containerEl: HTMLElement): void {
		this.buildNoteListSetting(containerEl, {
			expectedClass: [
				'person',
				'organization',
				'belief-system'
			],
			label: 'Founder',
			resultKey: this.listKey('founder')
		});
	}

	/**
	 * Renders the `part-of` picker.
	 * @param containerEl The element the field renders into.
	 */
	buildPartOfSetting(containerEl: HTMLElement): void {
		this.buildNoteListSetting(containerEl, {
			expectedClass: ['organization', 'belief-system'],
			label: 'Part of',
			resultKey: this.listKey('partOf')
		});
	}
}

/**
 * Returns the default result of the fields every Constituent modal collects.
 * @returns The result.
 */
export function constituentModalResult(): ConstituentModalResult {
	return { ...entityModalResult(), partOf: [] };
}