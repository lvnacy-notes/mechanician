/** @file Loads and merges the vault and container schemas. */
import {
	TFile,
	type App,
	type TFolder
} from 'obsidian';
import type {
	SchemaBlock,
	SchemaFieldDefinition,
	SchemaRequest
} from '@lvnacy/mechanician-pact';
import { mergeOrder } from './merge-order';
import { parseSchema } from './parse-schema';
import { reportNotice } from '../errors/report';
import { SHIPPED_CLASSES } from '../../types';

/**
 * Returns the merged schema of a container, keyed by class. A vault block for a
 * class of another module is left out. Throws when a container block names a
 * class outside the module, or a vault block names a class no module ships.
 * @param request The app, container folder, module classes, and vault schema.
 * @returns The blocks.
 */
export async function loadSchema(request: SchemaRequest): Promise<Record<string, SchemaBlock>> {
	const {
		app,
		classes,
		folder,
		vaultSchemaPath
	} = request;
	const vaultNote = vaultSchemaPath ? app.vault.getAbstractFileByPath(vaultSchemaPath) : null;
	const vault = await readSchema(app, vaultNote instanceof TFile ? vaultNote : null);
	const local = await readSchema(app, findSchemaNote(folder));
	const merged: Record<string, SchemaBlock> = {};

	for (const name of new Set([...Object.keys(vault), ...Object.keys(local)])) {
		if (!classes.includes(name)) {
			if (!local[name] && SHIPPED_CLASSES.includes(name)) {
				continue;
			}
			throw new Error(`Shinji, you idiot! The operation was cancelled: the "${ name }" schema block's class does not belong to this container's module.`);
		}
		merged[name] = mergeBlocks(
			name,
			vault[name],
			local[name]
		);
	}

	return merged;
}

/**
 * Returns the first `*-schema.md` of a folder, in path order.
 * @param folder The folder.
 * @returns The note, or `null`.
 */
function findSchemaNote(folder: TFolder | null): TFile | null {
	const notes = (folder?.children ?? [])
		.filter((child): child is TFile => child instanceof TFile
			&& child.name.endsWith('-schema.md'))
		.sort((a, b) => a.path.localeCompare(b.path));
	return notes[0] ?? null;
}

/**
 * Returns the added field definitions of a block.
 * @param block The block.
 * @returns The definitions by name.
 */
function definitionsOf(block: SchemaBlock): Map<string, SchemaFieldDefinition> {
	return new Map(block.fields.flatMap((entry) => typeof entry === 'string'
		? []
		: Object.entries(entry)));
}

/**
 * Merges the two blocks of a class. The container block wins a conflict.
 * @param name The class.
 * @param vault The vault block.
 * @param local The container block.
 * @returns The merged block.
 */
function mergeBlocks(
	name: string,
	vault: SchemaBlock | undefined,
	local: SchemaBlock | undefined
): SchemaBlock {
	if (!vault || !local) {
		return vault ?? local ?? { fields: [] };
	}
	const definitions = definitionsOf(vault);
	for (const [field, definition] of definitionsOf(local)) {
		const other = definitions.get(field);
		if (other && JSON.stringify(other) !== JSON.stringify(definition)) {
			reportNotice(`The "${ name }" field "${ field }" differs between schemas. The container schema is used.`);
		}
		definitions.set(field, definition);
	}
	const names = mergeOrder({ base: namesOf(vault), preferred: namesOf(local) });
	const category = Array.from(new Set([...vault.category ?? [], ...local.category ?? []]));

	return {
		category,
		fields: names.map((field) => {
			const definition = definitions.get(field);
			return definition ? { [field]: definition } : field;
		})
	};
}

/**
 * Returns the field names of a block.
 * @param block The block.
 * @returns The names.
 */
function namesOf(block: SchemaBlock): string[] {
	return block.fields.flatMap((entry) => typeof entry === 'string' ? [entry] : Object.keys(entry));
}

/**
 * Reads a schema note.
 * @param app The Obsidian app.
 * @param file The note, or `null`.
 * @returns The blocks.
 */
async function readSchema(
	app: App,
	file: TFile | null
): Promise<Record<string, SchemaBlock>> {
	return file ? parseSchema(await app.vault.cachedRead(file)) : {};
}