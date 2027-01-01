/** @file Types and interfaces serving the Mechanician plugin alone. */
import type {
	Plugin,
	TFile,
	TFolder
} from 'obsidian';
import type {
	AccessionCardinality,
	AccessionRelease,
	AccessionSkip,
	ClassStatic,
	MechanicianApi
} from '@lvnacy/mechanician-pact';

/** The class values the Creative module ships. */
export const CREATIVE_CLASSES = [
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

export const SERIAL_STATUS_VALUES = [
	'backlog',
	'active',
	'ready',
	'published'
];

/** The part of a class's static side the engine reads. */
export type CreatableClass = Pick<ClassStatic, 'classValue' | 'fieldLayout' | 'accessionRules'>;

/** The slice of the plugin that the runtime needs from Obsidian. */
export type RuntimeHost = Pick<
	Plugin,
	| 'addCommand'
	| 'addSettingTab'
	| 'app'
	| 'loadData'
	| 'registerEvent'
	| 'saveData'
>;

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

/** One item of the Mechanician submenu. */
export interface FolderMenuItem {
	title: string;
	icon: string;
	onClick: () => void;
}

/** Returns a module's item for a folder, or `null` when it offers none. */
export type FolderMenuEntry = (folder: TFolder) => FolderMenuItem | null;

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