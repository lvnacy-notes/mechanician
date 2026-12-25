/**
 * @file The error thrown after an Accession pass in which at least one push
 * failed.
 */
import type {
	AccessionFailure,
	AccessionPush,
	FailedPush
} from '@lvnacy/mechanician-pact';

/**
 * Thrown after an Accession pass in which at least one push failed. Names
 * every push that landed and every push that failed.
 */
export class AccessionError extends Error implements AccessionFailure {
	readonly landed: AccessionPush[];
	readonly failed: FailedPush[];

	/**
	 * Builds the error from the pushes that landed and the pushes that failed.
	 * @param sourcePath The path of the creating note.
	 * @param landed The pushes that landed.
	 * @param failed The pushes that failed.
	 */
	constructor(
		sourcePath: string,
		landed: AccessionPush[],
		failed: FailedPush[]
	) {
		const landedText = landed.length > 0 ? landed.map(describePush).join('; ') : 'none';
		const failedText = failed
			.map((entry) => `${ describePush(entry.push) } (${ entry.reason })`)
			.join('; ');
		const message = `Accession for ${ sourcePath } finished with ${ failed.length } failed push(es). Landed: ${ landedText }. Failed: ${ failedText }.`;
		super(message);
		this.name = 'AccessionError';
		this.landed = landed;
		this.failed = failed;
	}
}

/**
 * Describes a push as `<path> <field> += <value>`.
 * @param push The push.
 * @returns The description.
 */
function describePush(push: AccessionPush): string {
	return `${ push.targetPath } ${ push.targetField } += ${ push.value }`;
}