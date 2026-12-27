/** @file The modal that lists planned changes for confirmation. */
import {
	Modal,
	Setting,
	type App
} from 'obsidian';
import type { Change } from '../../../types';

/** Lists changes, and runs the callback only when they are confirmed. */
export class ChangesModal extends Modal {
	private readonly changes: Change[];
	private readonly onConfirm: () => void;

	/**
	 * Stores the changes and the confirmation callback.
	 * @param app The Obsidian app.
	 * @param options The changes and the callback.
	 */
	constructor(app: App, options: {
		changes: Change[];
		onConfirm: () => void;
	}) {
		super(app);
		this.changes = options.changes;
		this.onConfirm = options.onConfirm;
	}

	/** Renders the list and the buttons. */
	override onOpen(): void {
		const { contentEl } = this;
		contentEl.createEl('h2', { text: 'Apply these changes?' });
		const list = contentEl.createEl('ul');
		for (const change of this.changes) {
			list.createEl('li', { text: change.label });
		}
		new Setting(contentEl)
			.addButton((button) => button
				.setButtonText('Cancel')
				.onClick(() => this.close()))
			.addButton((button) => button
				.setButtonText('Apply')
				.setCta()
				.onClick(() => {
					this.close();
					this.onConfirm();
				}));
	}
}
