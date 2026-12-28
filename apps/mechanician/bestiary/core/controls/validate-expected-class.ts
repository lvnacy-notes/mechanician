/**
 * @file Validates and applies the `expectedClass`option
 * shared by the note and value suggest controls.
 */

/**
 * Returns whether a frontmatter `class` value is accepted.
 * An undefined or empty `expectedClass` accepts any value.
 * @param expectedClass The accepted `class` values.
 * @param actual The note's frontmatter `class` value.
 * @returns Whether the value is accepted.
 */
export function matchesExpectedClass(
	expectedClass: string[] | undefined,
	actual: unknown
): boolean {
	if (!expectedClass || expectedClass.length === 0) {
		return true;
	}
	return typeof actual === 'string' && expectedClass.includes(actual);
}

/**
 * Throws when `expectedClass` is defined but is not an array of strings.
 * `undefined` and an empty array are valid and mean no class restriction.
 * @param expectedClass The value to validate.
 * @param controlName The name of the calling control,
 * used in the error message.
 */
export function validateExpectedClass(
	expectedClass: unknown,
	controlName: string
): void {
	if (expectedClass === undefined) {
		return;
	}
	const isValid = Array.isArray(expectedClass)
		&& expectedClass.every((value) => typeof value === 'string');
	if (!isValid) {
		throw new Error(`${ controlName } expectedClass must be an array of strings, received: ${ JSON.stringify(expectedClass) }`);
	}
}