/** @file Types and interfaces serving the Mechanician plugin alone. */
import type { Plugin, TFile } from 'obsidian';
import type {
	AccessionCardinality,
	AccessionRelease,
	AccessionSkip,
	ClassStatic,
	MechanicianApi
} from '@lvnacy/mechanician-pact';

/** The class values of the Core Entity leaves. */
export const CORE_ENTITY_CLASSES = [
	'artifact',
	'belief-system',
	'event',
	'organization',
	'person',
	'place',
	'timeline'
];

/** The class values a story container accepts. */
export const CREATIVE_CLASSES = [
	...CORE_ENTITY_CLASSES,
	'archive',
	'manuscript',
	'scene',
	'story'
];

export const DEFAULT_SETTINGS: PluginSettings = {
	modules: { creative: true },
	sceneTemplateEngine: 'templater',
	sceneTemplateFolder: '',
	vaultSchemaPath: ''
};

export const EDITORIAL_STATUS_VALUES = [
	'backlog',
	'in-progress',
	'revision',
	'ready',
	'complete',
	'abandoned'
];

export const SERIAL_STAGE = 'serial-draft';

/** Every class value Mechanician ships. */
export const SHIPPED_CLASSES = [...CREATIVE_CLASSES, 'image'];

export const SERIAL_STATUS_VALUES = [
	'backlog',
	'active',
	'ready',
	'published'
];

/** The part of a class's static side the engine reads. */
export type CreatableClass = Pick<ClassStatic, 'classValue' | 'fieldLayout' | 'accessionRules'>;

/** A class shipping with Mechanician, as the registry holds it. */
export type OrthodoxClass = Pick<ClassStatic, 'fieldLayout'> & { readonly name: string };

/** The slice of the plugin that the runtime needs from Obsidian. */
export type RuntimeHost = Pick<Plugin, 'addCommand' | 'addSettingTab' | 'app' | 'loadData' | 'saveData'>;

export type SceneTemplateEngine = 'core' | 'templater';

/**
 * Everything an Accession pass will do, resolved before anything is written.
 */
export interface AccessionPlan {
	dropped: DroppedLink[];
	pushes: PlannedPush[];
	skipped: AccessionSkip[];
}

/** One planned change and how to make it. */
export interface Change {
	label: string;
	apply: () => Promise<void>;
}

/**
 * A link in a field of the creating note naming no note,
 * met by a lenient rule.
 */
export interface DroppedLink {
	field: string;
	link: string;
}

/** One push the apply phase will attempt. */
export interface PlannedPush {
	cardinality: AccessionCardinality;
	onConflict?: AccessionRelease;
	ruleId: string;
	strict: boolean;
	target: TFile;
	targetField: string;
	value: string;
}

export interface PluginSettings {
	modules: { creative: boolean };
	sceneTemplateEngine: SceneTemplateEngine;
	/** Where scene templates are written: a folder, `/`, or `''`. */
	sceneTemplateFolder: string;
	/** The vault path of the vault-level schema note, or `''`. */
	vaultSchemaPath: string;
}

/** What one push did to its field. `previous` is set only after a transfer. */
export interface PushResult {
	outcome: 'added' | 'unchanged' | 'conflict' | 'transferred';
	previous?: string;
}

/** A started plugin. */
export interface Runtime {
	/** The API the plugin serves. */
	api: MechanicianApi;
	/** The current settings. */
	settings: PluginSettings;
	/** Saves the settings and releases everything the runtime started. */
	stop(): Promise<void>;
}

/** What a stage takes from its story. */
export interface StoryContext {
	abbreviation: string;
	affiliations: string[];
	root: string;
	tag: string;
	/** The folder scene templates live in. */
	templateRoot: string;
	title: string;
}