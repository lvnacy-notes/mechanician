/** @file Names the note of a new story. */

/**
 * Returns the file name of a new story note, without `.md`. A blank request
 * takes the folder name. Throws when the name holds a slash.
 * @param request The requested name and the story folder name.
 * @returns The name.
 */
export function storyNoteName(request: {
	requested: string;
	folderName: string;
}): string {
	const { folderName, requested } = request;
	const name = requested.trim().replace(/\.md$/i, '') || folderName;
	if (/[\\/]/.test(name)) {
		throw new Error('A note name cannot contain a slash.');
	}
	return name;
}
