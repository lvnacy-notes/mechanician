/** @file The types of a module schema. */

/** The `BaseModal` builder that collects an added field. */
export type ControlName =
	| 'dropdown'
	| 'list'
	| 'list-suggest'
	| 'multi-select'
	| 'note-link'
	| 'note-list'
	| 'text'
	| 'toggle';

/** A bare name is a base field or slot; a mapping adds a field. */
export type SchemaFieldEntry = string | { [key: string]: SchemaFieldDefinition };

/** The customizations of one class. */
export interface SchemaBlock {
	category?: string[];
	fields: SchemaFieldEntry[];
}

/** A field a schema adds. */
export interface SchemaFieldDefinition {
	label: string;
	control: ControlName;
	options?: string[];
	expectedClass?: string[];
}