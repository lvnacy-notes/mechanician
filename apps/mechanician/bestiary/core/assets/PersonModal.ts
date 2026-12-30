/** @file The modal that collects the fields of a new Person note. */
import type { App } from 'obsidian';
import type { EntityModalOptions, PersonModalResult } from '@lvnacy/mechanician-pact';
import { ConstituentModal, constituentModalResult } from './ConstituentModal';
import { Person } from './Person';

/** The values of the ethical alignment. */
const ETHICS = [
	'lawful',
	'neutral',
	'chaotic'
];

/** The values of the moral alignment. */
const MORALITY = [
	'good',
	'neutral',
	'evil'
];

/** Modal that collects the fields of a new Person note. */
export class PersonModal extends ConstituentModal<PersonModalResult> {
	/**
	 * Stores the submit callback and schema block with the default Person
	 * result.
	 * @param app The Obsidian app.
	 * @param options The submit callback and schema block.
	 */
	constructor(app: App, options: EntityModalOptions<PersonModalResult>) {
		super(app, { ...options, result: personModalResult() });
	}

	/** The Person class. */
	get objectClass(): typeof Person {
		return Person;
	}

	/**
	 * Renders the Person fields.
	 * @param containerEl The element the fields render into.
	 */
	leafFieldsOverride(containerEl: HTMLElement): void {
		this.buildDropdownSetting(containerEl, {
			label: 'Ethical alignment',
			options: ETHICS,
			resultKey: 'alignmentEthics'
		});
		this.buildDropdownSetting(containerEl, {
			label: 'Moral alignment',
			options: MORALITY,
			resultKey: 'alignmentMorality'
		});
		this.buildTextSetting(containerEl, { label: 'Role', resultKey: 'role' });
		this.buildTextSetting(containerEl, { label: 'Occupation', resultKey: 'occupation' });
		this.buildTextSetting(containerEl, { label: 'Significance', resultKey: 'significance' });
		this.buildPartOfSetting(containerEl);
		this.buildNoteListSetting(containerEl, {
			expectedClass: ['person'],
			label: 'Allies',
			resultKey: 'allies'
		});
		this.buildNoteListSetting(containerEl, {
			expectedClass: ['person'],
			label: 'Rivals',
			resultKey: 'rivals'
		});
		this.buildNoteListSetting(containerEl, {
			expectedClass: ['artifact'],
			label: 'Possessions',
			resultKey: 'possessions'
		});
	}
}

/**
 * Returns the default result of the Person modal.
 * @returns The result.
 */
export function personModalResult(): PersonModalResult {
	return {
		...constituentModalResult(),
		alignmentEthics: '',
		alignmentMorality: '',
		allies: [],
		occupation: '',
		possessions: [],
		rivals: [],
		role: '',
		significance: ''
	};
}