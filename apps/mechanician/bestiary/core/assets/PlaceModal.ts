/** @file The modal that collects the fields of a new Place note. */
import type { App } from 'obsidian';
import type { EntityModalOptions, PlaceModalResult } from '@lvnacy/mechanician-pact';
import { EntityModal, entityModalResult } from './EntityModal';
import { Place } from './Place';

/** Modal that collects the fields of a new Place note. */
export class PlaceModal extends EntityModal<PlaceModalResult> {
	/**
	 * Stores the submit callback and schema block with the default Place
	 * result.
	 * @param app The Obsidian app.
	 * @param options The submit callback and schema block.
	 */
	constructor(app: App, options: EntityModalOptions<PlaceModalResult>) {
		super(app, { ...options, result: placeModalResult() });
	}

	/** The Place class. */
	get objectClass(): typeof Place {
		return Place;
	}

	/**
	 * Renders nothing: Place has no fields of its own.
	 * @param _containerEl The element the fields render into.
	 */
	leafFieldsOverride(_containerEl: HTMLElement): void {
		return;
	}
}

/**
 * Returns the default result of the Place modal.
 * @returns The result.
 */
export function placeModalResult(): PlaceModalResult {
	return entityModalResult();
}