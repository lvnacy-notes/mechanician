/** @file Computes the vault path of a note object. */
import type { ClassInstance } from '@lvnacy/mechanician-pact';

/**
 * Returns the vault path of a note: `<folder>/<filename>.md`,
 * without the folder prefix when the folder is the vault root (`''` or `'/'`).
 * @param instance The note object.
 * @returns The path.
 */
export function notePath(instance: ClassInstance): string {
	const folderPart = instance.folder === '' || instance.folder === '/' ? '' : `${ instance.folder }/`;
	return `${ folderPart }${ instance.filename }.md`;
}