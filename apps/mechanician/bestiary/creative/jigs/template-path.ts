/** @file Locates scene templates. */

/**
 * Returns the folder a story's scene templates live in.
 * @param setting The template folder setting: a folder, `/`, or `''`.
 * @param storyRoot The story folder.
 * @returns The setting's folder, or the story folder when the setting is empty.
 */
export function templateRoot(
	setting: string,
	storyRoot: string
): string {
	return setting === '' ? storyRoot : setting;
}

/**
 * Returns the path of a template.
 * @param root The folder, `/` for the vault root.
 * @param name The file name.
 * @returns The vault path.
 */
export function templatePath(
	root: string,
	name: string
): string {
	return root === '/' ? name : `${ root }/${ name }`;
}
