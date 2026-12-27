/**
 * @file Reads the static side of a note object's
 * class and validates the parts the engine uses.
 */
import type { ClassInstance } from '@lvnacy/mechanician-pact';
import type { CreatableClass } from '../../types';

/**
 * Returns whether a value is a class with a non-empty `classValue`,
 * a `fieldLayout()`, and, when present, a function `accessionRules`.
 * @param value The value.
 * @returns Whether it is a creatable class.
 */
function isCreatableClass(value: unknown): value is CreatableClass {
	if (typeof value !== 'function') {
		return false;
	}
	const classValue = member(value, 'classValue');
	const accessionRules = member(value, 'accessionRules');
	return typeof classValue === 'string'
		&& classValue !== ''
		&& typeof member(value, 'fieldLayout') === 'function'
		&& (accessionRules === undefined || typeof accessionRules === 'function');
}

/**
 * Returns the names of a class's layout, in order. A slot is named `<slot>`.
 * Throws when an entry is malformed or a name repeats.
 * @param cls The class.
 * @param owner The class name used in error messages.
 * @returns The names.
 */
export function layoutNamesOf(
	cls: CreatableClass,
	owner: string
): string[] {
	const layout: unknown = cls.fieldLayout();
	if (!Array.isArray(layout)) {
		throw new Error(`${ owner }: fieldLayout() must return a list.`);
	}

	const entries: unknown[] = layout;
	const names: string[] = [];
	for (const entry of entries) {
		const record = typeof entry === 'object' && entry !== null ? entry : {};
		const key = member(record, 'key');
		const slot = member(record, 'slot');
		let name = '';
		if (typeof key === 'string') {
			name = key;
		} else if (typeof slot === 'string') {
			name = `<${ slot }>`;
		}
		if (name === '') {
			throw new Error(`${ owner }: every fieldLayout() entry must be { key } or { slot }.`);
		}
		if (names.includes(name)) {
			throw new Error(`${ owner }: fieldLayout() lists "${ name }" more than once.`);
		}
		names.push(name);
	}
	return names;
}

/**
 * Reads one member of an object.
 * @param value The object.
 * @param key The member name.
 * @returns The member.
 */
export function member(
	value: object,
	key: string
): unknown {
	return Reflect.get(value, key);
}

/**
 * Returns the static side of an instance's class.
 * Throws when the class lacks a non-empty `classValue`
 * or a `fieldLayout()`.
 * @param instance The note object.
 * @returns The static side.
 */
export function staticSideOf(instance: ClassInstance): CreatableClass {
	const { constructor } = instance;
	if (!isCreatableClass(constructor)) {
		throw new Error(`${ instance.constructor.name } cannot be created: its class needs a non-empty static classValue and a static fieldLayout().`);
	}
	return constructor;
}