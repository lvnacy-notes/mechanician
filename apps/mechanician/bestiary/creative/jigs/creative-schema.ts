/** @file Loads the schema of a story container. */
import type { App, TFolder } from 'obsidian';
import type { SchemaBlock } from '@lvnacy/mechanician-pact';
import { loadSchema } from '../../../engine';
import { CREATIVE_CLASSES } from '../../../types';

/**
 * Loads the merged Creative schema.
 * @param request The app, the story folder or `null`, and the vault schema.
 * @returns The blocks by class.
 */
export function loadCreativeSchema(request: {
	app: App;
	folder: TFolder | null;
	vaultSchemaPath: string;
}): Promise<Record<string, SchemaBlock>> {
	return loadSchema({ ...request, classes: CREATIVE_CLASSES });
}