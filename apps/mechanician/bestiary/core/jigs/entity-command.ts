/** @file Builds the container-free create command of an Entity leaf. */
import type { App, Command } from 'obsidian';
import type {
	EntityModalOptions,
	EntityModalResult,
	SchemaBlock
} from '@lvnacy/mechanician-pact';
import type { BaseClass } from '../assets/BaseClass';
import {
	loadSchema,
	markNoteCreated,
	reportError,
	resolveContainer
} from '../../../engine';
import {
	CORE_ENTITY_CLASSES,
	CREATIVE_CLASSES,
	type PluginSettings
} from '../../../types';

/** What one leaf's command is built from. */
interface EntityCommandDefinition<TResult extends EntityModalResult> {
	app: App;
	classValue: string;
	/** Builds the note object from the submitted options. */
	createInstance: (options: TResult & {
		folder: string;
		schema: SchemaBlock | undefined;
	}) => BaseClass;
	name: string;
	/** Opens the leaf's modal. */
	openModal: (options: EntityModalOptions<TResult>) => void;
	resolveFolder: (app: App) => Promise<string>;
	settings: PluginSettings;
}

/**
 * Builds a command that opens a leaf's modal, then creates and opens the note.
 * @param definition The leaf's parts.
 * @returns The command.
 */
export function buildEntityCommand<TResult extends EntityModalResult>(
	definition: EntityCommandDefinition<TResult>
): Command {
	const id = `core-create-${ definition.classValue }`;

	return {
		id,
		name: definition.name,
		callback: () => {
			openEntityModal(definition)
				.catch((error: unknown) => reportError(id, error));
		}
	};
}

/**
 * Loads the leaf's schema block and opens its modal. Inside a story the story's
 * schema applies over the vault schema, and elsewhere the vault schema alone.
 * @param definition The leaf's parts.
 */
async function openEntityModal<TResult extends EntityModalResult>(
	definition: EntityCommandDefinition<TResult>
): Promise<void> {
	const {
		app,
		classValue,
		createInstance,
		openModal,
		resolveFolder,
		settings
	} = definition;
	const container = resolveContainer(app, app.workspace.getActiveFile()?.parent ?? null);
	const story = container !== 'conflict' && container?.type === 'story' ? container.note : null;
	const folder = await resolveFolder(app);
	const { [classValue]: schema } = await loadSchema({
		app,
		classes: story ? CREATIVE_CLASSES : CORE_ENTITY_CLASSES,
		folder: story?.parent ?? null,
		vaultSchemaPath: settings.vaultSchemaPath
	});

	openModal({
		schema,
		onSubmit: async (result) => {
			const file = await createInstance({
				...result,
				folder,
				schema
			}).create();
			try {
				await app.workspace.getLeaf(false).openFile(file);
			} catch (error) {
				throw markNoteCreated(error);
			}
		}
	});
}