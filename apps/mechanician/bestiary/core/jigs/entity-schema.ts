/** @file Builds the Core Entity blocks of a scaffolded schema note. */
import type { SchemaBlock } from '@lvnacy/mechanician-pact';
import { Artifact } from '../assets/Artifact';
import { BeliefSystem } from '../assets/BeliefSystem';
import { Event } from '../assets/Event';
import { Organization } from '../assets/Organization';
import { Person } from '../assets/Person';
import { Place } from '../assets/Place';
import { Timeline } from '../assets/Timeline';
import { layoutNamesOf } from '../../../engine';

/**
 * Returns a block for each Entity leaf: the loaded block when there is one,
 * otherwise the class layout.
 * @param schema The loaded blocks, keyed by class.
 * @returns The blocks, keyed by class.
 */
export function entitySchemaBlocks(
	schema: Record<string, SchemaBlock>
): Record<string, SchemaBlock> {
	return Object.fromEntries([
		Artifact,
		BeliefSystem,
		Event,
		Organization,
		Person,
		Place,
		Timeline
	].map((cls) => [
		cls.classValue,
		schema[cls.classValue] ?? { fields: layoutNamesOf(cls, cls.name) }
	]));
}