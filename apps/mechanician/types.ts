/** @file Every exported type and interface that serves the Mechanician plugin alone. */
import type { Plugin, TFile } from 'obsidian';
import type {
	AccessionCardinality,
	AccessionRelease,
	AccessionSkip,
	ClassStatic,
	MechanicianApi,
} from '@lvnacy/mechanician-pact';

/** Everything an Accession pass will do, resolved before anything is written. */
/** A link in a field of the creating note that names no note, met by a lenient rule. */
export interface DroppedLink {
	field: string;
	link: string;
}

export interface AccessionPlan {
	dropped: DroppedLink[];
	pushes: PlannedPush[];
	skipped: AccessionSkip[];
}

/** The part of a class's static side the engine reads. */
export type CreatableClass = Pick<ClassStatic, 'classValue' | 'fieldLayout' | 'accessionRules'>;

/** One push the apply phase will attempt. */
export interface PlannedPush {
	cardinality: AccessionCardinality;
	onConflict?: AccessionRelease;
	ruleIndex: number;
	strict: boolean;
	target: TFile;
	targetField: string;
	value: string;
}

/** What one push did to its field. `previous` is set only after a transfer. */
export interface PushResult {
	outcome: 'added' | 'unchanged' | 'conflict' | 'transferred';
	previous?: string;
}

export interface PluginSettings {
	enabled: boolean;
	greeting: string;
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

/** The slice of the plugin that the runtime needs from Obsidian. */
export type RuntimeHost = Pick<Plugin, 'app' | 'loadData' | 'saveData'>;

/** The options a value suggest control accepts. */
export interface ValueSuggestOptions {
	/** Accepted frontmatter `class` values. Omit or pass an empty list to accept any. */
	expectedClass?: string[];
	/** `single` completes the whole field; `list` completes the fragment after the last comma. */
	mode?: 'single' | 'list';
}