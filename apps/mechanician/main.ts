/** @file The plugin entry point: starts the runtime on load and stops it on unload. */
import { Plugin } from 'obsidian';
import { MechanicianApi } from '@lvnacy/mechanician-pact';
import { startRuntime } from './runtime';
import type { Runtime } from './types';

/** The plugin entry point. It starts the runtime on load and stops it on unload. */
export default class MechanicianPlugin extends Plugin {
	/** The running plugin, or `null` when not loaded. */
	private runtime: Runtime | null = null;

	/** The API the plugin serves. Throws before the plugin has loaded. */
	get api(): MechanicianApi {
		if (!this.runtime) {
			throw new Error('Mechanician has not finished loading.');
		}
		return this.runtime.api;
	}

	/** Starts the runtime. */
	async onload(): Promise<void> {
		this.runtime = await startRuntime(this);
	}

	/** Stops the runtime, which saves the settings. */
	onunload(): void {
		void this.runtime?.stop();
		this.runtime = null;
	}
}