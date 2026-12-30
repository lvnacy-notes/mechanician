/** @file The modal that collects the fields of a new Artifact note. */
import type { App } from 'obsidian';
import type { EntityModalOptions, ArtifactModalResult } from '@lvnacy/mechanician-pact';
import { Artifact } from './Artifact';
import { EntityModal, entityModalResult } from './EntityModal';

/** The values of the condition. */
const CONDITIONS = [
	'intact',
	'damaged',
	'lost',
	'destroyed',
	'unknown',
	'hidden'
];

/** Modal that collects the fields of a new Artifact note. */
export class ArtifactModal extends EntityModal<ArtifactModalResult> {
	/**
	 * Stores the submit callback and schema block with the default Artifact
	 * result.
	 * @param app The Obsidian app.
	 * @param options The submit callback and schema block.
	 */
	constructor(app: App, options: EntityModalOptions<ArtifactModalResult>) {
		super(app, { ...options, result: artifactModalResult() });
	}

	/** The Artifact class. */
	get objectClass(): typeof Artifact {
		return Artifact;
	}

	/**
	 * Renders the Artifact fields.
	 * @param containerEl The element the fields render into.
	 */
	leafFieldsOverride(containerEl: HTMLElement): void {
		this.buildNoteLinkSetting(containerEl, {
			expectedClass: [
				'person',
				'place',
				'organization'
			],
			label: 'Origin',
			resultKey: 'origin'
		});
		this.buildDropdownSetting(containerEl, {
			label: 'Condition',
			options: CONDITIONS,
			resultKey: 'condition'
		});
		this.buildNoteLinkSetting(containerEl, {
			expectedClass: ['person', 'organization'],
			label: 'Possessor',
			resultKey: 'possessor'
		});
	}
}

/**
 * Returns the default result of the Artifact modal.
 * @returns The result.
 */
export function artifactModalResult(): ArtifactModalResult {
	return {
		...entityModalResult(),
		condition: '',
		origin: '',
		possessor: ''
	};
}