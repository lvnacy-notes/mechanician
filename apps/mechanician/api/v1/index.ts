/** @file Builds the version 1 API the plugin serves. */
import type { App } from 'obsidian';
import type { MechanicianApiV1 } from '@lvnacy/mechanician-pact';
import {
	Archive,
	Artifact,
	ArtifactModal,
	BaseClass,
	BaseModal,
	BeliefSystem,
	BeliefSystemModal,
	CategorySuggest,
	Constituent,
	ConstituentModal,
	Entity,
	EntityModal,
	Event,
	EventModal,
	FileSuggest,
	FolderSuggest,
	Image,
	ImageModal,
	Manuscript,
	ManuscriptModal,
	NoteSuggest,
	Organization,
	OrganizationModal,
	Person,
	PersonModal,
	Place,
	PlaceModal,
	Scene,
	SceneModal,
	Story,
	StoryArchive,
	StoryModal,
	Timeline,
	TimelineModal,
	getStagePipeline,
	getStoryStages,
	matchesExpectedClass,
	validateExpectedClass,
	ValueSuggest
} from '../../bestiary';
import {
	buildFrontmatterBlock,
	createNote,
	loadSchema,
	mergeOrder,
	reportError,
	resolveContainer,
	assertLinkResolves,
	resolveNoteFile,
	runAccession,
	type ClassRegistry
} from '../../engine';
import {
	carry,
	claim,
	link,
	patchRule
} from '../../rulebook';

/**
 * Builds the v1 API, binding the engine functions to the app and the registry
 * functions to the engine. The returned object must satisfy the pact's
 * `MechanicianApiV1`, which is what holds the plugin's classes to the pact.
 * @param app The Obsidian app.
 * @param registry The class registry.
 * @returns The API.
 */
export function buildApiV1(
	app: App,
	registry: ClassRegistry
): MechanicianApiV1 {
	const create: MechanicianApiV1['engine']['createNote'] = (instance) => {
		if (!(instance instanceof BaseClass)) {
			return Promise.reject(new Error('Only an instance of a class extending BaseClass can be created.'));
		}
		return createNote(
			app,
			instance,
			registry
		);
	};
	const run: MechanicianApiV1['engine']['runAccession'] = (source, rules) => runAccession(
		app,
		source,
		rules
	);

	return {
		containers: { resolveContainer },
		creative: {
			Manuscript,
			ManuscriptModal,
			Scene,
			SceneModal,
			Story,
			StoryArchive,
			StoryModal,
			getStagePipeline,
			getStoryStages
		},
		layout: { mergeOrder },
		schema: { loadSchema },
		core: {
			Archive,
			Artifact,
			ArtifactModal,
			BaseClass,
			BaseModal,
			BeliefSystem,
			BeliefSystemModal,
			CategorySuggest,
			Constituent,
			ConstituentModal,
			Entity,
			EntityModal,
			Event,
			EventModal,
			FileSuggest,
			FolderSuggest,
			Image,
			ImageModal,
			NoteSuggest,
			Organization,
			OrganizationModal,
			Person,
			PersonModal,
			Place,
			PlaceModal,
			Timeline,
			TimelineModal,
			ValueSuggest,
			buildFrontmatterBlock,
			matchesExpectedClass,
			reportError,
			assertLinkResolves,
			resolveNoteFile,
			validateExpectedClass
		},
		engine: { createNote: create, runAccession: run },
		registry: {
			register: (cls) => {
				assertExtendsBaseClass(cls);
				registry.register(cls);
			},
			has: (classValue) => registry.has(classValue),
			list: () => registry.list()
		},
		rulebook: {
			carry,
			claim,
			link,
			patchRule
		}
	};
}

/**
 * Throws unless the value is a class extending `BaseClass`.
 * @param cls The value.
 */
function assertExtendsBaseClass(cls: unknown): void {
	if (typeof cls !== 'function' || !(cls.prototype instanceof BaseClass)) {
		throw new Error('Only a class extending BaseClass can be registered.');
	}
}