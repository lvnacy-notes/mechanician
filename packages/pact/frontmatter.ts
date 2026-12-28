/** @file The type of a value written to a note's frontmatter. */

/** A value that can be written to a note's frontmatter. */
export type FrontmatterValue =
	| string
	| number
	| boolean
	| null
	| FrontmatterValue[]
	| { [key: string]: FrontmatterValue };