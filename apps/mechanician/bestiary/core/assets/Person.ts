/** @file The note of a person. */
import type { App } from 'obsidian';
import type {
	AccessionRule,
	CategoryGroup,
	FrontmatterValue,
	PersonInstance,
	PersonOptions
} from '@lvnacy/mechanician-pact';
import { Constituent } from './Constituent';
import {
	foundedTables,
	linkingTable,
	possessionTables
} from '../jigs/entity-tables';
import { claim, link } from '../../../rulebook';

/** A note recording a person. */
export class Person extends Constituent implements PersonInstance {
	/** Value written to the `class` frontmatter field. */
	static override classValue = 'person';

	readonly alignmentEthics: string;
	readonly alignmentMorality: string;
	readonly allies: string[];
	readonly occupation: string;
	readonly rivals: string[];
	readonly role: string;
	readonly significance: string;

	/**
	 * Stores the note's options.
	 * @param app The Obsidian app.
	 * @param options The note's options.
	 */
	constructor(app: App, options: PersonOptions) {
		super(app, options);
		this.alignmentEthics = options.alignmentEthics ?? '';
		this.alignmentMorality = options.alignmentMorality ?? '';
		this.allies = options.allies ?? [];
		this.occupation = options.occupation ?? '';
		this.rivals = options.rivals ?? [];
		this.role = options.role ?? '';
		this.significance = options.significance ?? '';
	}

	/**
	 * Returns the parent's Accession rules and this class's.
	 * @returns The rules.
	 */
	static override accessionRules(): AccessionRule[] {
		return [
			...super.accessionRules(),
			link({
				from: ['allies'],
				into: 'allies',
				strict: false,
				targetClass: ['person']
			}),
			link({
				from: ['rivals'],
				into: 'rivals',
				strict: false,
				targetClass: ['person']
			}),
			claim({
				from: ['possessions'],
				into: 'possessor',
				recordIn: 'former-possessors',
				releaseFrom: 'possessions',
				strict: false,
				targetClass: ['artifact']
			})
		];
	}

	/**
	 * Returns the class's category vocabulary.
	 * @returns The groups.
	 */
	static override categoryOptions(): CategoryGroup[] {
		return [{ pickOne: true, values: ['real', 'fictional'] }];
	}

	/**
	 * Returns the value for a layout key.
	 * @param key The layout key.
	 * @returns The value.
	 */
	override fieldValue(key: string): FrontmatterValue | undefined {
		switch (key) {
			case 'alignment-ethics':
				return this.alignmentEthics;
			case 'alignment-morality':
				return this.alignmentMorality;
			case 'allies':
				return this.allies;
			case 'occupation':
				return this.occupation;
			case 'rivals':
				return this.rivals;
			case 'role':
				return this.role;
			case 'significance':
				return this.significance;
			default:
				return super.fieldValue(key);
		}
	}

	/**
	 * Returns the allies, rivals, possessions, and founded tables.
	 * @returns The section.
	 */
	override getBodyAccessory(): string {
		return [
			'## Allies',
			linkingTable({
				columns: [
					'category AS Category',
					'role AS Role',
					'occupation AS Occupation',
					'significance AS Significance',
					'alignment-ethics AS Ethics',
					'alignment-morality AS Morality',
					'part-of AS "Part of"'
				],
				field: 'allies',
				sort: ['file.name ASC']
			}),
			'## Rivals',
			linkingTable({
				columns: [
					'category AS Category',
					'role AS Role',
					'occupation AS Occupation',
					'significance AS Significance',
					'alignment-ethics AS Ethics',
					'alignment-morality AS Morality',
					'part-of AS "Part of"'
				],
				field: 'rivals',
				sort: ['file.name ASC']
			}),
			possessionTables(),
			foundedTables()
		].join('\n\n');
	}

	/**
	 * Returns the layout keys between `modified` and `source`.
	 * @returns The keys.
	 */
	static override leafFields(): string[] {
		return [
			'alignment-ethics',
			'alignment-morality',
			'role',
			'occupation',
			'significance',
			'part-of',
			'allies',
			'rivals',
			'founded',
			'possessions',
			'events'
		];
	}
}