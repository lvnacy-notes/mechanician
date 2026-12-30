/** @file Tests that each Entity modal renders its fields in order. */
import {
	afterEach,
	describe,
	expect,
	it,
	vi
} from 'vitest';
import { App, Setting } from 'obsidian-test-mocks/obsidian';
import { ArtifactModal } from './ArtifactModal';
import { BeliefSystemModal } from './BeliefSystemModal';
import { EventModal } from './EventModal';
import { OrganizationModal } from './OrganizationModal';
import { PersonModal } from './PersonModal';
import { PlaceModal } from './PlaceModal';
import { TimelineModal } from './TimelineModal';

/**
 * Returns the expected labels with the leaf's between the shared ones.
 * @param own The labels of the leaf's fields.
 * @param category Whether the Category field renders.
 * @returns The labels.
 */
function around(
	own: string[],
	category = true
): string[] {
	return [
		'Filename',
		...category ? ['Category'] : [],
		'Affiliations',
		'Aliases',
		...own,
		'Source',
		'Related',
		'Context',
		'Tags'
	];
}

describe('Entity modals', () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	it.each([
		[
			PersonModal,
			around([
				'Ethical alignment',
				'Moral alignment',
				'Role',
				'Occupation',
				'Significance',
				'Part of',
				'Allies',
				'Rivals',
				'Possessions'
			])
		],
		[
			OrganizationModal,
			around([
				'Part of',
				'Founder',
				'Possessions'
			])
		],
		[
			BeliefSystemModal,
			around([
				'Start date',
				'End date',
				'Region',
				'Part of',
				'Founder'
			])
		],
		[PlaceModal, around([])],
		[
			ArtifactModal,
			around([
				'Origin',
				'Condition',
				'Possessor'
			])
		],
		[
			EventModal,
			around([
				'Start date',
				'End date',
				'Timeline',
				'Places',
				'Participants'
			])
		],
		[TimelineModal, around(['Start date', 'End date'], false)]
	])('renders the fields of %o in frontmatter order', (Modal, expected) => {
		const setName = vi.spyOn(Setting.prototype, 'setName');
		const modal = new Modal(
			App.createConfigured__().asOriginalType__(),
			{ onSubmit: () => undefined }
		);

		modal.onOpen();

		expect(setName.mock.calls.map(([name]) => name)).toEqual(expected);
	});
});