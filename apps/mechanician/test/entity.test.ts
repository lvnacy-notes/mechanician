/** @file Tests the Core Entity classes against the engine. */
import {
	afterEach,
	describe,
	expect,
	it,
	vi
} from 'vitest';
import {
	buildApp,
	readNote,
	watchNotices
} from './fakes';
import {
	Artifact,
	BeliefSystem,
	Event,
	Organization,
	Person,
	Place,
	Timeline
} from '../bestiary';
import { layoutNamesOf } from '../engine';

const LEAVES = [
	Artifact,
	BeliefSystem,
	Event,
	Organization,
	Person,
	Place,
	Timeline
];

/**
 * Returns a leaf's layout with its own keys between the shared ones.
 * @param own The leaf's keys.
 * @returns The expected layout names.
 */
function around(own: string[]): string[] {
	return [
		'class',
		'category',
		'affiliations',
		'aliases',
		'created',
		'modified',
		...own,
		'source',
		'related',
		'context',
		'tags'
	];
}

describe('Entity layouts', () => {
	it.each([
		[
			Person,
			[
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
			]
		],
		[
			Organization,
			[
				'membership',
				'part-of',
				'founder',
				'founded',
				'possessions',
				'events'
			]
		],
		[
			BeliefSystem,
			[
				'date-start',
				'date-end',
				'region',
				'membership',
				'part-of',
				'founder',
				'founded'
			]
		],
		[Place, []],
		[
			Artifact,
			[
				'origin',
				'condition',
				'possessor',
				'former-possessors'
			]
		],
		[
			Event,
			[
				'date-start',
				'date-end',
				'timeline',
				'places',
				'participants'
			]
		],
		[
			Timeline,
			[
				'date-start',
				'date-end',
				'events'
			]
		]
	])('writes the keys of %o in order', (cls, own) => {
		const names = layoutNamesOf(cls, cls.name);

		expect(names).toEqual(around(own));
	});
});

describe('Entity Accession rules', () => {
	it('push only into fields every target class carries', () => {
		const layouts = new Map(LEAVES.map((cls) => [
			cls.classValue,
			layoutNamesOf(cls, cls.name)
		]));
		const rules = LEAVES.flatMap((cls) => cls.accessionRules());

		const missing = rules.flatMap((rule) => rule.targetClass
			.flatMap((target) => [rule.targetField, rule.onConflict?.recordIn]
				.filter((field) => field !== undefined)
				.filter((field) => !layouts.get(target)?.includes(field))
				.map((field) => `${ rule.id } -> ${ target }.${ field }`)));

		expect(missing).toEqual([]);
	});
});

describe('Entity creation', () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	it('writes nothing when part-of names no note', async () => {
		const app = buildApp();
		const person = new Person(app, { filename: 'Ada', partOf: ['[[Nobody]]'] });

		await expect(person.create()).rejects.toThrow('Nobody');

		expect(app.vault.getAbstractFileByPath('Ada.md')).toBeNull();
	});

	it('records membership on the organization a note is part of', async () => {
		const app = buildApp({ Guild: { class: 'organization' } });

		await new Person(app, { filename: 'Ada', partOf: ['[[Guild]]'] }).create();

		expect((await readNote(app, 'Guild')).membership).toEqual(['[[Ada]]']);
	});

	it('takes a possession from its holder and keeps the history', async () => {
		const app = buildApp({
			Bilbo: { class: 'person', possessions: ['[[Ring]]'] },
			Ring: { class: 'artifact', possessor: '[[Bilbo]]' }
		});
		watchNotices();
		vi.spyOn(console, 'warn').mockImplementation(() => undefined);

		await new Organization(app, { filename: 'Council', possessions: ['[[Ring]]'] }).create();

		expect(await readNote(app, 'Ring')).toEqual({
			'class': 'artifact',
			'former-possessors': ['[[Bilbo]]'],
			'possessor': '[[Council]]'
		});
		expect((await readNote(app, 'Bilbo')).possessions).toEqual([]);
	});

	it('adds an artifact to the possessions of its possessor', async () => {
		const app = buildApp({ Ada: { class: 'person' } });

		await new Artifact(app, { filename: 'Ring', possessor: '[[Ada]]' }).create();

		expect((await readNote(app, 'Ada')).possessions).toEqual(['[[Ring]]']);
	});

	it('adds an event to its participants and timeline', async () => {
		const app = buildApp({ Ada: { class: 'person' }, Age: { class: 'timeline' } });

		await new Event(app, {
			filename: 'Siege',
			participants: ['[[Ada]]'],
			timeline: '[[Age]]'
		}).create();

		expect((await readNote(app, 'Ada')).events).toEqual(['[[Siege]]']);
		expect((await readNote(app, 'Age')).events).toEqual(['[[Siege]]']);
	});

	it('returns alliances, rivalries, and foundings to the notes named', async () => {
		const app = buildApp({ Ada: { class: 'person' }, Cato: { class: 'person' } });

		await new Person(app, {
			allies: ['[[Ada]]'],
			filename: 'Brom',
			rivals: ['[[Cato]]']
		}).create();
		await new BeliefSystem(app, { filename: 'Creed', founder: ['[[Ada]]'] }).create();

		expect(await readNote(app, 'Ada')).toMatchObject({
			allies: ['[[Brom]]'],
			founded: ['[[Creed]]']
		});
		expect((await readNote(app, 'Cato')).rivals).toEqual(['[[Brom]]']);
	});
});

describe('free text or link fields', () => {
	it.each([
		[
			'region',
			(value: string) => new BeliefSystem(buildApp(), { filename: 'Creed', region: value })
		],
		['origin', (value: string) => new Artifact(buildApp(), { filename: 'Ring', origin: value })]
	])('keeps free text in %s and refuses a dead link', (key, build) => {
		const kept = build('the north').fieldValue(key);

		expect(kept).toBe('the north');
		expect(() => build('[[Nowhere]]')).toThrow('Nowhere');
	});
});

describe('Entity bodies', () => {
	it('orders the sections and drops the empty accessory', () => {
		const body = new Place(buildApp(), { filename: 'Hill' }).getBody();

		const headings = body.split('\n').filter((line) => /^## /.test(line));

		expect(headings).toEqual([
			'## Summary',
			'## Dashboard',
			'## History',
			'## notes'
		]);
	});

	it.each([
		[
			Person,
			[
				'## Allies',
				'## Rivals',
				'## Possessions',
				'## Possessions (from possessor)',
				'## Founded',
				'## Founded (from founder)'
			]
		],
		[
			Organization,
			[
				'## Membership',
				'## Membership (from part-of)',
				'## Founded',
				'## Founded (from founder)',
				'## Possessions',
				'## Possessions (from possessor)'
			]
		],
		[
			BeliefSystem,
			[
				'## Doctrine',
				'## Membership',
				'## Membership (from part-of)',
				'## Founded',
				'## Founded (from founder)'
			]
		],
		[Timeline, ['## Events', '## Events (from timeline)']]
	])('heads the tables of %o', (Leaf, expected) => {
		const section = new Leaf(buildApp(), { filename: 'New' }).getBodyAccessory();

		const headings = section.split('\n').filter((line) => /^## /.test(line));

		expect(headings).toEqual(expected);
	});
});
