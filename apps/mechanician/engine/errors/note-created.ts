/** @file Marks and detects errors thrown after a note was already written. */

/**
 * Marks an error as thrown after the note was written.
 * A thrown value that is not an `Error` is wrapped in one.
 * @param error The thrown value.
 * @returns The marked error.
 */
export function markNoteCreated(error: unknown): Error {
	const marked = error instanceof Error ? error : new Error(String(error));
	return Object.assign(
		marked,
		{ noteCreated: true }
	);
}

/**
 * Returns whether an error was thrown after the note was written.
 * @param error The thrown value.
 * @returns Whether the note exists.
 */
export function wasNoteCreated(error: unknown): boolean {
	return error instanceof Error && 'noteCreated' in error && error.noteCreated === true;
}