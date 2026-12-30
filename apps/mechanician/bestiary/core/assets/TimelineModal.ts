/** @file The modal that collects the fields of a new Timeline note. */
import type { App } from 'obsidian';
import type { EntityModalOptions, TimelineModalResult } from '@lvnacy/mechanician-pact';
import { EntityModal, entityModalResult } from './EntityModal';
import { Timeline } from './Timeline';

/** Modal that collects the fields of a new Timeline note. */
export class TimelineModal extends EntityModal<TimelineModalResult> {
	/**
	 * Stores the submit callback and schema block with the default Timeline
	 * result.
	 * @param app The Obsidian app.
	 * @param options The submit callback and schema block.
	 */
	constructor(app: App, options: EntityModalOptions<TimelineModalResult>) {
		super(app, { ...options, result: timelineModalResult() });
	}

	/** The Timeline class. */
	get objectClass(): typeof Timeline {
		return Timeline;
	}

	/**
	 * Renders the Timeline fields.
	 * @param containerEl The element the fields render into.
	 */
	leafFieldsOverride(containerEl: HTMLElement): void {
		this.buildDateSetting(containerEl, { label: 'Start date', resultKey: 'dateStart' });
		this.buildDateSetting(containerEl, { label: 'End date', resultKey: 'dateEnd' });
	}
}

/**
 * Returns the default result of the Timeline modal.
 * @returns The result.
 */
export function timelineModalResult(): TimelineModalResult {
	return {
		...entityModalResult(),
		dateEnd: '',
		dateStart: ''
	};
}