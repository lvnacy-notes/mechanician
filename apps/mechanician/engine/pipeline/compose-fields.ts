/** @file Assembles a note object's frontmatter in layout order. */
import type {
	ClassInstance,
	FrontmatterValue,
	SchemaBlock,
	SlotName
} from '@lvnacy/mechanician-pact';
import { layoutNamesOf, member } from './class-static';
import { mergeOrder } from '../schema/merge-order';
import type { CreatableClass } from '../../types';

/** The instance member each slot expands from. */
const SLOT_MEMBERS: Record<SlotName, string> = {
	'manuscript-links': 'pipeline',
	'status': 'statusFieldKey'
};

/**
 * Returns the frontmatter of a note object, in written order: the class layout
 * merged with its schema block, with slots expanded.
 * @param instance The note object.
 * @param cls The static side of its class.
 * @returns The fields.
 */
export function composeFields(
	instance: ClassInstance,
	cls: CreatableClass
): Record<string, FrontmatterValue | undefined> {
	const base = layoutNamesOf(cls, instance.constructor.name);
	const names = instance.schema
		? mergeOrder({ base, preferred: schemaNames(instance.schema) })
		: base;
	const fields: Record<string, FrontmatterValue | undefined> = {};

	for (const name of names) {
		const slot = slotOf(name);
		if (slot) {
			for (const key of expandSlot(instance, slot)) {
				fields[key] = instance.fieldValue(key);
			}
		} else {
			fields[name] = base.includes(name)
				? instance.fieldValue(name)
				: instance.schemaFields?.[name];
		}
	}

	return fields;
}

/**
 * Returns the keys a slot expands to.
 * @param instance The note object.
 * @param slot The slot.
 * @returns The keys.
 */
function expandSlot(
	instance: ClassInstance,
	slot: SlotName
): string[] {
	const value = member(instance, SLOT_MEMBERS[slot]);
	if (typeof value === 'string') {
		return [value];
	}
	if (Array.isArray(value) && value.every((key) => typeof key === 'string')) {
		return value;
	}
	throw new Error(`${ instance.constructor.name } cannot fill the <${ slot }> slot.`);
}

/**
 * Returns the field names a schema block lists.
 * @param schema The block.
 * @returns The names.
 */
function schemaNames(schema: SchemaBlock): string[] {
	return schema.fields.flatMap((entry) => typeof entry === 'string' ? [entry] : Object.keys(entry));
}

/**
 * Returns the slot a name marks, if any.
 * @param name A layout name.
 * @returns The slot, or `undefined` for a key.
 */
function slotOf(name: string): SlotName | undefined {
	const slot = /^<(.+)>$/.exec(name)?.[1];
	return slot !== undefined && slot in SLOT_MEMBERS ? slot as SlotName : undefined;
}