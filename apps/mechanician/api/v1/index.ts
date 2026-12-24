/** @file Builds the version 1 API the plugin serves. */
import type { App } from 'obsidian';
import type { MechanicianApiV1 } from '@lvnacy/mechanician-pact';
import {
	BaseClass,
	BaseModal
} from '../../bestiary';
import {
	createNote,
	reportError,
	runAccession,
} from '../../engine';
import type { ClassRegistry } from '../../registry';

/**
 * Builds the v1 API, binding the engine functions to the app and the registry
 * functions to the engine. The returned object must satisfy the pact's
 * `MechanicianApiV1`, which is what holds the plugin's classes to the pact.
 * @param app The Obsidian app.
 * @param registry The class registry.
 * @returns The API.
 */
export function buildApiV1(
	app: App,
	registry: ClassRegistry
): MechanicianApiV1 {
	const create: MechanicianApiV1['engine']['createNote'] = (instance) => createNote(
		app,
		instance
	);
	const run: MechanicianApiV1['engine']['runAccession'] = (
		source,
		rules
	) => runAccession(
		app,
		source,
		rules
	);

	return {
		core: {
			BaseClass,
			BaseModal,
			reportError,
		},
		engine: {
			createNote: create,
			runAccession: run
		},
		registry: {
			register: (cls) => registry.register(cls),
			has: (classValue) => registry.has(classValue),
			list: () => registry.list(),
		},
	};
}