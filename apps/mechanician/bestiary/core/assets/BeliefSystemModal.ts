/** @file The modal that collects the fields of a new BeliefSystem note. */
import type { App } from 'obsidian';
import type { EntityModalOptions, BeliefSystemModalResult } from '@lvnacy/mechanician-pact';
import { BeliefSystem } from './BeliefSystem';
import { ConstituentModal, constituentModalResult } from './ConstituentModal';

/** Modal that collects the fields of a new BeliefSystem note. */
export class BeliefSystemModal extends ConstituentModal<BeliefSystemModalResult> {
	/**
	 * Stores the submit callback and schema block with the default
	 * BeliefSystem result.
	 * @param app The Obsidian app.
	 * @param options The submit callback and schema block.
	 */
	constructor(app: App, options: EntityModalOptions<BeliefSystemModalResult>) {
		super(app, { ...options, result: beliefSystemModalResult() });
	}

	/** The BeliefSystem class. */
	get objectClass(): typeof BeliefSystem {
		return BeliefSystem;
	}

	/**
	 * Renders the BeliefSystem fields.
	 * @param containerEl The element the fields render into.
	 */
	leafFieldsOverride(containerEl: HTMLElement): void {
		this.buildDateSetting(containerEl, { label: 'Start date', resultKey: 'dateStart' });
		this.buildDateSetting(containerEl, { label: 'End date', resultKey: 'dateEnd' });
		this.buildNoteLinkSetting(containerEl, {
			expectedClass: ['place'],
			label: 'Region',
			resultKey: 'region'
		});
		this.buildPartOfSetting(containerEl);
		this.buildFounderSetting(containerEl);
	}
}

/**
 * Returns the default result of the BeliefSystem modal.
 * @returns The result.
 */
export function beliefSystemModalResult(): BeliefSystemModalResult {
	return {
		...constituentModalResult(),
		dateEnd: '',
		dateStart: '',
		founder: [],
		region: ''
	};
}