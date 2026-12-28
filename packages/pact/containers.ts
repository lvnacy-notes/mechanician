/** @file The types of containers. */
import type { TFile } from 'obsidian';

/** The `class` of a container note. */
export type ContainerType = 'library' | 'publication' | 'story';

/** A folder's container note and its type. */
export interface Container {
	note: TFile;
	type: ContainerType;
}