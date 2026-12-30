/** @file The modal that collects the fields of a new Organization note. */
import type { App } from 'obsidian';
import type { EntityModalOptions, OrganizationModalResult } from '@lvnacy/mechanician-pact';
import { ConstituentModal, constituentModalResult } from './ConstituentModal';
import { Organization } from './Organization';

/** Modal that collects the fields of a new Organization note. */
export class OrganizationModal extends ConstituentModal<OrganizationModalResult> {
	/**
	 * Stores the submit callback and schema block with the default
	 * Organization result.
	 * @param app The Obsidian app.
	 * @param options The submit callback and schema block.
	 */
	constructor(app: App, options: EntityModalOptions<OrganizationModalResult>) {
		super(app, { ...options, result: organizationModalResult() });
	}

	/** The Organization class. */
	get objectClass(): typeof Organization {
		return Organization;
	}

	/**
	 * Renders the Organization fields.
	 * @param containerEl The element the fields render into.
	 */
	leafFieldsOverride(containerEl: HTMLElement): void {
		this.buildPartOfSetting(containerEl);
		this.buildFounderSetting(containerEl);
		this.buildNoteListSetting(containerEl, {
			expectedClass: ['artifact'],
			label: 'Possessions',
			resultKey: 'possessions'
		});
	}
}

/**
 * Returns the default result of the Organization modal.
 * @returns The result.
 */
export function organizationModalResult(): OrganizationModalResult {
	return {
		...constituentModalResult(),
		founder: [],
		possessions: []
	};
}