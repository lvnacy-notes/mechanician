/** @file The types of the API the plugin serves. */
import type {
	App,
	TFile,
	TFolder
} from 'obsidian';
import type {
	AccessionResult,
	AccessionRule,
	AccessionRulePatch,
	CarryRuleOptions,
	ClaimRuleOptions,
	LinkRuleOptions
} from './accession';
import type { BaseClassConstructor, BaseClassInstance } from './base-class';
import type { BaseModalConstructor } from './base-modal';
import type { ClassInstance, ClassStatic } from './class';
import type { Container } from './containers';
import type {
	ArchiveConstructor,
	CategorySuggestConstructor,
	FileSuggestConstructor,
	FolderSuggestConstructor,
	ImageConstructor,
	ImageModalConstructor,
	NoteSuggestConstructor,
	ValueSuggestConstructor
} from './core';
import type {
	CreativeConstructor,
	CreativeModalConstructor,
	ManuscriptModalResult,
	ManuscriptOptions,
	SceneModalResult,
	SceneOptions,
	StoryModalResult,
	StoryOptions
} from './creative';
import type {
	ArtifactInstance,
	ArtifactModalResult,
	ArtifactOptions,
	BeliefSystemInstance,
	BeliefSystemModalResult,
	BeliefSystemOptions,
	ConstituentConstructor,
	ConstituentInstance,
	ConstituentModalResult,
	EntityConstructor,
	EntityInstance,
	EntityLeafConstructor,
	EntityModalConstructor,
	EntityModalInstance,
	EntityModalOptions,
	EntityModalResult,
	EventInstance,
	EventModalResult,
	EventOptions,
	OrganizationModalResult,
	OrganizationOptions,
	PersonInstance,
	PersonModalResult,
	PersonOptions,
	PlaceModalResult,
	PlaceOptions,
	TimelineInstance,
	TimelineModalResult,
	TimelineOptions
} from './entity';
import type { FrontmatterValue } from './frontmatter';
import type { ArchiveOptions } from './options';
import type { SchemaBlock } from './schema';

export interface ContainersApi {
	/** Returns the nearest container at or above a folder. */
	resolveContainer(app: App, folder: TFolder | null): Container | 'conflict' | null;
}

/** The classes and functions the plugin serves at `api.v1.core`. */
export interface CoreApi {
	Archive: ArchiveConstructor;
	BaseClass: BaseClassConstructor;
	BaseModal: BaseModalConstructor;
	CategorySuggest: CategorySuggestConstructor;
	FileSuggest: FileSuggestConstructor;
	FolderSuggest: FolderSuggestConstructor;
	Image: ImageConstructor;
	ImageModal: ImageModalConstructor;
	Artifact: EntityLeafConstructor<ArtifactOptions, ArtifactInstance>;
	ArtifactModal: EntityModalConstructor<ArtifactModalResult>;
	BeliefSystem: EntityLeafConstructor<BeliefSystemOptions, BeliefSystemInstance>;
	BeliefSystemModal: EntityModalConstructor<BeliefSystemModalResult>;
	Constituent: ConstituentConstructor;
	ConstituentModal: abstract new (
		app: App,
		options: EntityModalOptions<ConstituentModalResult> & { result: ConstituentModalResult }
	) => EntityModalInstance<ConstituentModalResult>;
	Entity: EntityConstructor;
	EntityModal: abstract new (
		app: App,
		options: EntityModalOptions<EntityModalResult> & { result: EntityModalResult }
	) => EntityModalInstance<EntityModalResult>;
	Event: EntityLeafConstructor<EventOptions, EventInstance>;
	EventModal: EntityModalConstructor<EventModalResult>;
	Organization: EntityLeafConstructor<OrganizationOptions, ConstituentInstance>;
	OrganizationModal: EntityModalConstructor<OrganizationModalResult>;
	Person: EntityLeafConstructor<PersonOptions, PersonInstance>;
	PersonModal: EntityModalConstructor<PersonModalResult>;
	Place: EntityLeafConstructor<PlaceOptions, EntityInstance>;
	PlaceModal: EntityModalConstructor<PlaceModalResult>;
	Timeline: EntityLeafConstructor<TimelineOptions, TimelineInstance>;
	TimelineModal: EntityModalConstructor<TimelineModalResult>;
	NoteSuggest: NoteSuggestConstructor;
	ValueSuggest: ValueSuggestConstructor;
	/** Builds a `---`-delimited frontmatter block. */
	buildFrontmatterBlock(fields: Record<string, FrontmatterValue | undefined>): string;
	/** Returns whether a frontmatter `class` value is accepted. */
	matchesExpectedClass(expectedClass: string[] | undefined, actual: unknown): boolean;
	/** Logs the error to the console and shows one Notice. */
	reportError(context: string, error: unknown): void;
	/** Resolves a wikilink to its note. Throws when it does not resolve. */
	/**
	 * Throws when a value written as a wikilink does not resolve. Free text
	 * passes.
	 */
	assertLinkResolves(
		app: App,
		sourcePath: string,
		value: string
	): void;
	resolveNoteFile(
		app: App,
		sourcePath: string,
		rawLink: string
	): TFile;
	/** Throws when `expectedClass` is defined but is not a list of strings. */
	validateExpectedClass(expectedClass: unknown, controlName: string): void;
}

/** What creating a note produced. */
export interface CreateResult {
	file: TFile;
	accession: AccessionResult;
}

export interface CreativeApi {
	Manuscript: CreativeConstructor<ManuscriptOptions>;
	ManuscriptModal: CreativeModalConstructor<ManuscriptModalResult>;
	Scene: CreativeConstructor<SceneOptions>;
	SceneModal: CreativeModalConstructor<SceneModalResult>;
	Story: CreativeConstructor<StoryOptions>;
	StoryArchive: CreativeConstructor<ArchiveOptions>;
	StoryModal: CreativeModalConstructor<StoryModalResult>;
	getStagePipeline(lengthForm: string): string[];
	getStoryStages(frontmatter: Record<string, unknown>): string[];
}

/** The engine functions served on the plugin API. */
export interface EngineApi {
	/** Creates a note from an instance of a class extending `BaseClass`. */
	createNote(instance: BaseClassInstance): Promise<CreateResult>;
	/** Plans and applies a rule list for a note that already exists. */
	runAccession(source: ClassInstance, rules: AccessionRule[]): Promise<AccessionResult>;
}

export interface LayoutApi {
	/** Orders a schema's names against a base order. */
	mergeOrder(orders: {
		base: string[];
		preferred: string[];
	}): string[];
}

/** The API the plugin serves, by version. */
export interface MechanicianApi {
	v1: MechanicianApiV1;
}

/** The surface served at `api.v1` on the plugin. */
export interface MechanicianApiV1 {
	containers: ContainersApi;
	core: CoreApi;
	creative: CreativeApi;
	engine: EngineApi;
	layout: LayoutApi;
	registry: RegistryApi;
	rulebook: RulebookApi;
	schema: SchemaApi;
}

export interface SchemaApi {
	/** Loads and merges a container's schema, keyed by class value. */
	loadSchema(request: SchemaRequest): Promise<Record<string, SchemaBlock>>;
}

/** What loading a schema takes. */
export interface SchemaRequest {
	app: App;
	/** The container folder, or `null` for the vault schema alone. */
	folder: TFolder | null;
	/** The classes the container's module ships. */
	classes: string[];
	vaultSchemaPath?: string;
}

/** The registry functions served on the plugin API. */
export interface RegistryApi {
	/**
	 * Claims the class's `class` value. Throws when the class
	 * does not satisfy the contract or the value is claimed.
	 */
	register(cls: ClassStatic): void;
	has(classValue: string): boolean;
	list(): string[];
}

/** The rulebook functions served on the plugin API. */
export interface RulebookApi {
	/** Builds a rule that copies a field onto its targets. */
	carry(options: CarryRuleOptions): AccessionRule;
	/** Builds a rule that takes over a single-link field. */
	claim(options: ClaimRuleOptions): AccessionRule;
	/** Builds a rule that links its targets to the creating note. */
	link(options: LinkRuleOptions): AccessionRule;
	/**
	 * Returns a new list in which one rule takes the patched fields. Throws
	 * when no rule in the list has the patch's `id`.
	 */
	patchRule(rules: AccessionRule[], change: AccessionRulePatch): AccessionRule[];
}