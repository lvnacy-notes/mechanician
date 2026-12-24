/**
 * @file Reports errors and non-fatal conditions to the console and as Notices.
 */
import { Notice } from 'obsidian';

/**
 * Returns the message of an error, or the
 * string form of any other thrown value.
 * @param error The thrown value.
 * @returns The message.
 */
export function errorMessage(error: unknown): string {
	return error instanceof Error ? error.message : String(error);
}

/**
 * Logs the error to the console and shows one Notice.
 * @param context What was being done when the error was thrown.
 * @param error The thrown value.
 */
export function reportError(context: string, error: unknown): void {
	console.error(
		`Mechanician: ${ context }`,
		error
	);
	new Notice(`Mechanician: ${ errorMessage(error) }`);
}

/**
 * Shows one Notice for a non-fatal condition and
 * logs the detail to the console when one is given.
 * @param message The text shown in the Notice.
 * @param detail Extra detail written to the console.
 */
export function reportNotice(message: string, detail?: unknown): void {
	if (detail !== undefined) {
		console.warn(
			`Mechanician: ${ message }`,
			detail
		);
	}
	new Notice(`Mechanician: ${ message }`);
}