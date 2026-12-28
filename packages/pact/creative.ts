/** @file The declarations of the Creative module. */
import type { App } from 'obsidian';
import type { BaseClassInstance, BaseClassStatic } from './base-class';
import type { BaseModalInstance, ModalResult } from './base-modal';
import type { BaseOptions } from './options';
import type { SchemaBlock } from './schema';

/******************************************************************************
 * Types
 *****************************************************************************/

/** A Creative class. */
export type CreativeConstructor<TOptions extends BaseOptions> = (new (
	app: App,
	options: TOptions
) => BaseClassInstance) & BaseClassStatic;

/** A Creative modal. */
export type CreativeModalConstructor<TResult extends ModalResult<BaseOptions>> = new (
	app: App,
	options: {
		onSubmit: (result: TResult) => void | Promise<void>;
		schema?: SchemaBlock;
		stages?: string[];
		defaults?: SceneDefaults;
	}
) => BaseModalInstance<TResult>;

export type SceneModalResult = ModalResult<SceneOptions>;

export type StoryModalResult = ModalResult<StoryOptions>;

/******************************************************************************
 * Interfaces
 *****************************************************************************/

/** The Longform project configuration of a manuscript. */
export interface LongformConfig {
	format: string;
	title: string;
	draftTitle: string;
	workflow: string;
	sceneFolder: string;
	sceneTemplate: string;
	scenes: string[];
}

/** What the manuscript modal collects. */
export interface ManuscriptModalResult extends ModalResult<BaseOptions> {
	stage: string;
}

export interface ManuscriptOptions extends BaseOptions, Partial<LongformConfig> {
	editorialStatus?: string;
	priorStage?: string | null;
	stage?: string;
	storyTag?: string;
}

/** The values a new scene's form starts with. */
export interface SceneDefaults {
	editorialStatus: string;
	stage: string;
	tags: string[];
}

export interface SceneOptions extends BaseOptions {
	chapter?: string;
	editorialStatus?: string;
	stage?: string;
}

export interface StoryOptions extends BaseOptions {
	appleBooks?: string;
	barnesNoble?: string;
	bookBlurb?: string;
	cover?: string;
	coverAltText?: string;
	cycle?: string;
	editorialStatus?: string;
	envoyProject?: string;
	epub?: string;
	gitRepoUrl?: string;
	manuscriptLinks?: Record<string, string>;
	pdf?: string;
	published?: boolean;
	/** The story's stages, when they differ from its length/form's. */
	stages?: string[];
	stage?: string;
	storyStatus?: string;
	title?: string;
	titleAbbv?: string;
	vaultMembership?: string[];
}