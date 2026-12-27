/** @file The types of a class's frontmatter order. */

/** One position in a class's frontmatter order. */
export type FieldLayoutEntry = { key: string } | { slot: SlotName };

/** A position whose keys are decided at write time. */
export type SlotName = 'manuscript-links' | 'status';