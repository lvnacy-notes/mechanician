/** @file The modal that collects the fields of a new Event note. */
import type { App } from 'obsidian';
import type { EntityModalOptions, EventModalResult } from '@lvnacy/mechanician-pact';
import { EntityModal, entityModalResult } from './EntityModal';
import { Event } from './Event';

/** Modal that collects the fields of a new Event note. */
export class EventModal extends EntityModal<EventModalResult> {
	/**
	 * Stores the submit callback and schema block with the default Event
	 * result.
	 * @param app The Obsidian app.
	 * @param options The submit callback and schema block.
	 */
	constructor(app: App, options: EntityModalOptions<EventModalResult>) {
		super(app, { ...options, result: eventModalResult() });
	}

	/** The Event class. */
	get objectClass(): typeof Event {
		return Event;
	}

	/**
	 * Renders the Event fields.
	 * @param containerEl The element the fields render into.
	 */
	leafFieldsOverride(containerEl: HTMLElement): void {
		this.buildDateSetting(containerEl, { label: 'Start date', resultKey: 'dateStart' });
		this.buildDateSetting(containerEl, { label: 'End date', resultKey: 'dateEnd' });
		this.buildNoteLinkSetting(containerEl, {
			expectedClass: ['timeline'],
			label: 'Timeline',
			resultKey: 'timeline'
		});
		this.buildNoteListSetting(containerEl, {
			expectedClass: ['place'],
			label: 'Places',
			resultKey: 'places'
		});
		this.buildNoteListSetting(containerEl, {
			expectedClass: ['person', 'organization'],
			label: 'Participants',
			resultKey: 'participants'
		});
	}
}

/**
 * Returns the default result of the Event modal.
 * @returns The result.
 */
export function eventModalResult(): EventModalResult {
	return {
		...entityModalResult(),
		dateEnd: '',
		dateStart: '',
		participants: [],
		places: [],
		timeline: ''
	};
}