/** @file Builds the Dataview tables of Entity note bodies. */

/** What one table shows and the order it shows it in. */
interface TableShape {
	/** Each column after `Title`, as `<field> AS <Label>`. */
	columns: string[];
	sort: string[];
}

/** The values an affiliations row shares with this note. */
const SHARED = 'sort(filter(affiliations, (value) => econtains(this.affiliations, value)))';

/**
 * Returns the table of other notes sharing any of this note's affiliations,
 * showing and sorted by the shared values.
 * @returns The query block.
 */
export function affiliationsTable(): string {
	return query({
		columns: [
			'class AS Class',
			'category AS Category',
			`${ SHARED } AS Shared`
		],
		sort: [`${ SHARED } ASC`, 'file.name ASC'],
		where: [
			'file.path != this.file.path',
			'any(this.affiliations, (value) => econtains(affiliations, value))'
		]
	});
}

/**
 * Returns the tables of the things this note founded.
 * @returns The headed tables.
 */
export function foundedTables(): string {
	return pairedTables({
		columns: [
			'class AS Class',
			'category AS Category',
			'founder AS Founders',
			'membership AS Members',
			'part-of AS "Part of"'
		],
		counterpart: 'founder',
		field: 'founded',
		sort: ['class ASC', 'file.name ASC']
	});
}

/**
 * Returns the table of the notes whose field links to this note.
 * @param table The field queried on the other notes, and the table's shape.
 * @returns The query block.
 */
export function linkingTable(table: TableShape & { field: string }): string {
	const {
		columns,
		field,
		sort
	} = table;

	return query({
		columns,
		sort,
		where: [`contains(${ field }, this.file.link)`]
	});
}

/**
 * Returns the tables of this note's members.
 * @returns The headed tables.
 */
export function membershipTables(): string {
	return pairedTables({
		columns: [
			'class AS Class',
			'category AS Category',
			'role AS Role',
			'occupation AS Occupation',
			'significance AS Significance',
			'part-of AS "Part of"'
		],
		counterpart: 'part-of',
		field: 'membership',
		sort: ['class ASC', 'file.name ASC']
	});
}

/**
 * Returns the table of the notes listed in this note's field, followed by the
 * table of the notes whose counterpart field links to this note. Both have the
 * same shape, so a difference between their rows is a difference between the
 * two fields.
 * @param pair The field of this note, its counterpart on other notes, and the
 * shape of both tables.
 * @returns The headed tables.
 */
export function pairedTables(pair: TableShape & {
	counterpart: string;
	field: string;
}): string {
	const {
		columns,
		counterpart,
		field,
		sort
	} = pair;
	const heading = `## ${ field.charAt(0).toUpperCase() }${ field.slice(1) }`;

	return [
		heading,
		query({
			columns,
			sort,
			where: [`contains(this.${ field }, file.link)`]
		}),
		`${ heading } (from ${ counterpart })`,
		linkingTable({
			columns,
			field: counterpart,
			sort
		})
	].join('\n\n');
}

/**
 * Returns the tables of the artifacts this note possesses.
 * @returns The headed tables.
 */
export function possessionTables(): string {
	return pairedTables({
		columns: [
			'category AS Category',
			'condition AS Condition',
			'origin AS Origin',
			'possessor AS Possessor',
			'former-possessors AS "Former possessors"'
		],
		counterpart: 'possessor',
		field: 'possessions',
		sort: ['category ASC', 'file.name ASC']
	});
}

/**
 * Lays out the lines of one clause, indented and comma-separated.
 * @param lines The clause's entries.
 * @returns The clause body.
 */
function clause(lines: string[]): string {
	return lines.map((line) => `    ${ line }`).join(',\n');
}

/**
 * Writes a table query as a Dataview block, one column, condition, or sort key
 * to a line.
 * @param table The columns, conditions, and sort keys.
 * @returns The block.
 */
function query(table: TableShape & { where: string[] }): string {
	const {
		columns,
		sort,
		where
	} = table;

	return [
		'```dataview',
		'TABLE without ID',
		clause(['file.link AS Title', ...columns]),
		'WHERE',
		where.map((condition) => clause([condition])).join('\nAND\n'),
		'SORT',
		clause(sort),
		'```'
	].join('\n');
}