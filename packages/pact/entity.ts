/** @file The declarations of the Core Entity classes and their modals. */
import type { App } from 'obsidian';
import type { BaseClassInstance, BaseClassStatic } from './base-class';
import type { BaseModalInstance, ModalResult } from './base-modal';
import type { BaseOptions } from './options';

/******************************************************************************
 * Types
 *****************************************************************************/

/** The constructor and static members of `Constituent`. */
export type ConstituentConstructor = (abstract new (
	app: App,
	options: ConstituentOptions
) => ConstituentInstance) & EntityStatic;

/** The values every Constituent modal collects. */
export type ConstituentModalResult = EntityModalResult & { partOf: string[] };

/** The constructor and static members of `Entity`. */
export type EntityConstructor = (abstract new (
	app: App,
	options: EntityOptions
) => EntityInstance) & EntityStatic;

/** The constructor of an Entity leaf class. */
export type EntityLeafConstructor<
	TOptions extends EntityOptions,
	TInstance extends EntityInstance
> = (new (app: App, options: TOptions) => TInstance) & EntityStatic;

/** The constructor of an Entity leaf modal. */
export type EntityModalConstructor<TResult extends EntityModalResult> = new (
	app: App,
	options: EntityModalOptions<TResult>
) => EntityModalInstance<TResult>;

/** The values every Entity modal collects. */
export type EntityModalResult = ModalResult<EntityOptions>;

export type ArtifactModalResult = ModalResult<ArtifactOptions>;

export type BeliefSystemModalResult = ModalResult<BeliefSystemOptions>;

export type EventModalResult = ModalResult<EventOptions>;

export type OrganizationModalResult = ModalResult<OrganizationOptions>;

export type PersonModalResult = ModalResult<PersonOptions>;

export type PlaceModalResult = ModalResult<PlaceOptions>;

export type TimelineModalResult = ModalResult<TimelineOptions>;

/** The options a Place note accepts. */
export type PlaceOptions = EntityOptions;

/** The options an Organization note accepts. */
export type OrganizationOptions = ConstituentOptions;

/******************************************************************************
 * Interfaces
 *****************************************************************************/

/** The options an Artifact note accepts. */
export interface ArtifactOptions extends EntityOptions {
	condition?: string;
	/** Free text, or a wikilink that must resolve. */
	origin?: string;
	possessor?: string;
}

/** The members of an `Artifact` instance. */
export interface ArtifactInstance extends EntityInstance {
	readonly condition: string;
	readonly origin: string;
	readonly possessor: string;
}

/** The options a BeliefSystem note accepts. */
export interface BeliefSystemOptions extends Omit<ConstituentOptions, 'possessions'> {
	dateStart?: string;
	dateEnd?: string;
	/** Free text, or a wikilink that must resolve. */
	region?: string;
}

/** The members of a `BeliefSystem` instance. */
export interface BeliefSystemInstance extends ConstituentInstance {
	readonly dateEnd: string;
	readonly dateStart: string;
	readonly region: string;
}

/** The members of a `Constituent` instance. */
export interface ConstituentInstance extends EntityInstance {
	readonly founder: string[];
	readonly partOf: string[];
	readonly possessions: string[];
}

/** The options the Constituent classes accept. */
export interface ConstituentOptions extends EntityOptions {
	founder?: string[];
	partOf?: string[];
	possessions?: string[];
}

/** The members of an `Entity` instance. */
export interface EntityInstance extends BaseClassInstance {
	readonly aliases: string[];
	readonly related: string[];
	readonly source: string[];
	/** Returns the leaf tables. */
	getBodyAccessory(): string;
	/** Returns the shared tables. */
	getBodyDashboard(): string;
	/** Returns the closing notes section. */
	getBodyFreeform(): string;
	/** Returns the history section. */
	getBodyHistory(): string;
	/** Returns the opening summary section. */
	getBodyIntroduction(): string;
}

/** The members of an Entity modal. */
export interface EntityModalInstance<TResult extends EntityModalResult = EntityModalResult>
	extends BaseModalInstance<TResult>
{
	/** The class whose vocabulary the category field reads. */
	readonly objectClass: BaseClassStatic;
	/** Renders the `related` picker. */
	buildRelatedSetting(containerEl: HTMLElement): void;
	/** Renders the `source` picker. */
	buildSourceSetting(containerEl: HTMLElement): void;
	/** Renders the fields of the leaf class. */
	leafFieldsOverride(containerEl: HTMLElement): void;
}

/** What an Entity leaf modal takes beside the app. */
export interface EntityModalOptions<TResult extends EntityModalResult>
	extends Pick<BaseOptions, 'schema'>
{
	/** Called with the result object when the Create button is clicked. */
	onSubmit: (result: TResult) => void | Promise<void>;
}

/** The options every Entity accepts. */
export interface EntityOptions extends BaseOptions {
	aliases?: string[];
	related?: string[];
	source?: string[];
}

/** The static members of `Entity`. */
export interface EntityStatic extends BaseClassStatic {
	/** Returns the layout keys between `modified` and `source`. */
	leafFields(): string[];
}

/** The options an Event note accepts. */
export interface EventOptions extends EntityOptions {
	dateStart?: string;
	dateEnd?: string;
	participants?: string[];
	places?: string[];
	timeline?: string;
}

/** The members of an `Event` instance. */
export interface EventInstance extends EntityInstance {
	readonly dateEnd: string;
	readonly dateStart: string;
	readonly participants: string[];
	readonly places: string[];
	readonly timeline: string;
}

/** The options a Person note accepts. */
export interface PersonOptions extends Omit<ConstituentOptions, 'founder'> {
	alignmentEthics?: string;
	alignmentMorality?: string;
	allies?: string[];
	occupation?: string;
	rivals?: string[];
	role?: string;
	significance?: string;
}

/** The members of a `Person` instance. */
export interface PersonInstance extends ConstituentInstance {
	readonly alignmentEthics: string;
	readonly alignmentMorality: string;
	readonly allies: string[];
	readonly occupation: string;
	readonly rivals: string[];
	readonly role: string;
	readonly significance: string;
}

/** The options a Timeline note accepts. */
export interface TimelineOptions extends EntityOptions {
	dateStart?: string;
	dateEnd?: string;
}

/** The members of a `Timeline` instance. */
export interface TimelineInstance extends EntityInstance {
	readonly dateEnd: string;
	readonly dateStart: string;
}
