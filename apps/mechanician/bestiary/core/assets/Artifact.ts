/** @file The note of an artifact. */
import type { App } from 'obsidian';
import type {
	AccessionRule,
	ArtifactInstance,
	ArtifactOptions,
	CategoryGroup,
	FrontmatterValue
} from '@lvnacy/mechanician-pact';
import { Entity } from './Entity';
import { assertLinkResolves } from '../../../engine';
import { link } from '../../../rulebook';

/** A note recording an artifact. */
export class Artifact extends Entity implements ArtifactInstance {
	/** Value written to the `class` frontmatter field. */
	static override classValue = 'artifact';

	readonly condition: string;
	readonly origin: string;
	readonly possessor: string;

	/**
	 * Stores the note's options. Throws when `origin` is a wikilink naming
	 * no note.
	 * @param app The Obsidian app.
	 * @param options The note's options.
	 */
	constructor(app: App, options: ArtifactOptions) {
		super(app, options);
		this.condition = options.condition ?? '';
		this.origin = options.origin ?? '';
		this.possessor = options.possessor ?? '';
		assertLinkResolves(
			app,
			this.path,
			this.origin
		);
	}

	/**
	 * Returns the parent's Accession rules and this class's.
	 * @returns The rules.
	 */
	static override accessionRules(): AccessionRule[] {
		return [
			...super.accessionRules(),
			link({
				from: ['possessor'],
				into: 'possessions',
				strict: false,
				targetClass: ['person', 'organization']
			})
		];
	}

	/**
	 * Returns the class's category vocabulary.
	 * @returns The groups.
	 */
	static override categoryOptions(): CategoryGroup[] {
		return [
			{
				values: [
					'mundane',
					'technological',
					'supernatural'
				]
			},
			{
				values: [
					'weapon',
					'relic',
					'document',
					'tool'
				]
			},
			{
				pickOne: true,
				values: [
					'cursed',
					'blessed',
					'neutral'
				]
			}
		];
	}

	/**
	 * Returns the value for a layout key.
	 * @param key The layout key.
	 * @returns The value.
	 */
	override fieldValue(key: string): FrontmatterValue | undefined {
		switch (key) {
			case 'condition':
				return this.condition;
			case 'former-possessors':
				return [];
			case 'origin':
				return this.origin;
			case 'possessor':
				return this.possessor;
			default:
				return super.fieldValue(key);
		}
	}

	/**
	 * Returns the layout keys between `modified` and `source`.
	 * @returns The keys.
	 */
	static override leafFields(): string[] {
		return [
			'origin',
			'condition',
			'possessor',
			'former-possessors'
		];
	}
}