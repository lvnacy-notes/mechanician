/** @file The types that declare and report Accession, the creation-time reverse-edge push. */

/** The error thrown after an Accession pass in which at least one push failed. */
export interface AccessionFailure extends Error {
	/** The pushes that failed. */
	readonly failed: FailedPush[];
	/** The pushes that landed before the pass finished. */
	readonly landed: AccessionPush[];
}

/** One value written to one field of one target note. */
export interface AccessionPush {
	targetPath: string;
	targetField: string;
	value: string;
}

/** What an Accession pass did. */
export interface AccessionResult {
	/** Pushes that added a value. */
	pushed: AccessionPush[];
	/** Pushes whose note was already present in the target field. */
	unchanged: AccessionPush[];
	/** Pushes a lenient rule skipped. */
	skipped: AccessionSkip[];
}

/** Declares one reverse-edge push performed when a note is created. */
export interface AccessionRule {
	/** Fields on the creating note whose links identify the target notes. */
	from: string[];
	/** Field read off each target; its links, resolved relative to that target, become the notes pushed into. */
	through?: string;
	/** Relational array field on the pushed-into note that receives the value. */
	targetField: string;
	/** Values of `class` the pushed-into note may have. */
	targetClass: string[];
	/** What is pushed. Every pushed link is a bare `[[basename]]`. */
	values: AccessionValues;
	/** When true, an unresolvable link or a class mismatch is an error; when false, the push is skipped and reported. */
	strict: boolean;
}

/** A push a lenient rule skipped. */
export interface AccessionSkip {
	ruleIndex: number;
	reason: string;
}

/** What a rule pushes: a link to the creating note, or the links held in fields of the creating note. */
export type AccessionValues = 'self' | { fields: string[] };

/** A push that did not land, with the reason it failed. */
export interface FailedPush {
	push: AccessionPush;
	reason: string;
}