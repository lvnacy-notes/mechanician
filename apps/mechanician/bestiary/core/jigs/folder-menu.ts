/** @file The Mechanician submenu of a folder's context menu. */
import {
	TFolder,
	type Menu,
	type MenuItem,
	type TAbstractFile
} from 'obsidian';
import type { FolderMenuEntry } from '../../../types';

/** A menu item with `setSubmenu`, which Obsidian's typings leave out. */
type SubmenuItem = MenuItem & { setSubmenu: () => Menu };

/**
 * Builds the `file-menu` handler that shows one Mechanician submenu holding
 * every module's items for a folder. The submenu is absent on the vault root,
 * on a file, and where no module offers an item.
 * @param entries The modules' entries, in menu order.
 * @returns The handler.
 */
export function buildFolderMenu(
	entries: FolderMenuEntry[]
): (menu: Menu, file: TAbstractFile) => void {
	return (menu, file) => {
		if (!(file instanceof TFolder) || file.isRoot()) {
			return;
		}
		const offered = entries.flatMap((entry) => entry(file) ?? []);
		if (offered.length === 0) {
			return;
		}
		menu.addItem((parent) => {
			parent.setTitle('Mechanician');
			const submenu = (parent as SubmenuItem).setSubmenu();
			for (const {
				icon,
				onClick,
				title
			} of offered) {
				submenu.addItem((item) => item
					.setTitle(title)
					.setIcon(icon)
					.onClick(onClick));
			}
		});
	};
}