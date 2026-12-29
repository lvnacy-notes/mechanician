/**
 * @file The types that declare and report Accession, the creation-time
 * reverse-edge push.
 */

/******************************************************************************
 * Types
 *****************************************************************************/

/**
 * How many links a rule's target field holds: `'one'` is a text field,
 * `'many'` is a list field.
 */
export type AccessionCardinality = 'one' | 'many';

/**
 * What a rule pushes: a link to the creating note, or the links held in
 * fields of the creating note.
 */
export type AccessionValues = 'self' | { fields: string[] };

/******************************************************************************
 * Interfaces
 *****************************************************************************/

/**
 * The error thrown after an Accession pass in which at least one push failed.
 */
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

/** What a transfer does about the note that held the value before. */
export interface AccessionRelease {
	/**
	 * List field on the previous note from which the target's link is removed.
	 */
	releaseFrom: string;
	/**
	 * List field on the target that records each previous note, oldest first.
	 * Omit to keep no record.
	 */
	recordIn?: string;
}

/** What an Accession pass did. */
export interface AccessionResult {
	/** Pushes that did not land, each with the reason. */
	failed: FailedPush[];
	/** `'one'` fields moved from one note to another. */
	transferred: AccessionTransfer[];
	/** Pushes that added a value. */
	pushed: AccessionPush[];
	/** Pushes whose note was already present in the target field. */
	unchanged: AccessionPush[];
	/** Pushes a lenient rule skipped. */
	skipped: AccessionSkip[];
}

/** Declares one reverse-edge push performed when a note is created. */
export interface AccessionRule {
	/** Names the rule within its class's rule list. */
	id: string;
	/**
	 * Whether the target field holds one link as text or a list of links. A
	 * `'one'` field naming a different note is never overwritten.
	 */
	cardinality: AccessionCardinality;
	/** Fields on the creating note whose links identify the target notes. */
	from: string[];
	/**
	 * Lets a `'one'` rule replace a note already named in the target field.
	 * Omit to leave it in place.
	 */
	onConflict?: AccessionRelease;
	/**
	 * Field read off each target; its links, resolved relative to that target,
	 * become the notes pushed into.
	 */
	through?: string;
	/** Relational field on the pushed-into note that receives the value. */
	targetField: string;
	/** Values of `class` the pushed-into note may have. */
	targetClass: string[];
	/** What is pushed. Every pushed link is a bare `[[basename]]`. */
	values: AccessionValues;
	/**
	 * When true, an unresolvable link, a class mismatch, or a cardinality
	 * conflict is an error; when false, the push is skipped and reported.
	 */
	strict: boolean;
}

/** The change to make to one rule of a list. */
export interface AccessionRulePatch {
	/** Names the rule to change. */
	id: string;
	/** Returns the fields that replace those of the rule. */
	patch: (rule: AccessionRule) => Partial<Omit<AccessionRule, 'id'>>;
}

/** A push a lenient rule skipped. */
export interface AccessionSkip {
	ruleId: string;
	reason: string;
}

/** One `'one'` field moved from one note to another. */
export interface AccessionTransfer {
	targetPath: string;
	targetField: string;
	/** The value the field held. */
	previous: string;
	/** The value the field holds now. */
	value: string;
}

/** What a rule that copies a field onto its targets is built from. */
export interface CarryRuleOptions {
	/** Fields on the creating note that name the targets. */
	from: string[];
	/** The field copied, from the creating note to each target. */
	field: string;
	/** The `class` values a target may have. */
	targetClass: string[];
	/** Whether a planning failure is an error. */
	strict: boolean;
	/** A field followed off each note `from` reaches. */
	through?: string;
}

/** What a rule that takes over a single-link field is built from. */
export interface ClaimRuleOptions {
	/** Fields on the creating note that name the targets. */
	from: string[];
	/** The single-link field on each target. */
	into: string;
	/** The `class` values a target may have. */
	targetClass: string[];
	/** Whether a planning failure is an error. */
	strict: boolean;
	/** The list on the previous holder the target is removed from. */
	releaseFrom: string;
	/** A list on the target that records previous holders. */
	recordIn?: string;
}

/** A push that did not land, with the reason it failed. */
export interface FailedPush {
	push: AccessionPush;
	reason: string;
}

/** What a rule that links its targets to the creating note is built from. */
export interface LinkRuleOptions {
	/** Fields on the creating note that name the targets. */
	from: string[];
	/** The list field on each target. */
	into: string;
	/** The `class` values a target may have. */
	targetClass: string[];
	/** Whether a planning failure is an error. */
	strict: boolean;
}