/** @file The types of the API the plugin serves. */
import type { TFile } from 'obsidian';
import type {
	AccessionResult,
	AccessionRule
} from './accession';
import type { BaseClassConstructor } from './base-class';
import type { BaseModalConstructor } from './base-modal';
import type {
	ClassInstance,
	ClassStatic
} from './class';

/** The classes and functions the plugin serves at `api.v1.core`. */
export interface CoreApi {
	BaseClass: BaseClassConstructor;
	BaseModal: BaseModalConstructor;
	/** Logs the error to the console and shows one Notice. */
	reportError(context: string, error: unknown): void;
}

/** What creating a note produced. */
export interface CreateResult {
	file: TFile;
	accession: AccessionResult;
}

/** The engine functions served on the plugin API. */
export interface EngineApi {
	/** Creates a note from any instance satisfying the instance contract. */
	createNote(instance: ClassInstance): Promise<CreateResult>;
	/** Plans and applies a rule list for a note that already exists. */
	runAccession(
		source: ClassInstance,
		rules: AccessionRule[]
	): Promise<AccessionResult>;
}

/** The API the plugin serves, by version. */
export interface MechanicianApi {
	v1: MechanicianApiV1;
}

/** The surface served at `api.v1` on the plugin. */
export interface MechanicianApiV1 {
	core: CoreApi;
	engine: EngineApi;
	registry: RegistryApi;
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