/** @file Tests transferring a single-link field from one note to another. */
import type { App } from 'obsidian';
import type {
	AccessionRule,
	ClassInstance
} from '@lvnacy/mechanician-pact';
import {
	describe,
	expect,
	it,
} from 'vitest';
import { applyAccession } from './apply';
import { planAccession } from './plan';
import { assertAccessionRules } from './validate-rule';

/** A rule by which a new owner claims the items in its `possessions`. */
const claim: AccessionRule = {
	cardinality: 'one',
	id: 'transfer',
	from: ['possessions'],
	onConflict: {
		releaseFrom: 'possessions',
		recordIn: 'former-possessors'
	},
	strict: false,
	targetClass: ['artifact'],
	targetField: 'possessor',
	values: 'self',
};

/** Builds a vault of the Ring, held by Smeagol, and Smeagol. */
function vault() {
	const notes: Record<string, Record<string, unknown>> = {
		Ring: {
			class: 'artifact',
			possessor: '[[Smeagol]]'
		},
		Smeagol: {
			class: 'person',
			possessions: [
				'[[Ring|precious]]',
				'[[Fish]]'
			]
		},
	};
	const fileOf = (name: string) => name in notes ? {
		basename: name,
		path: name
	} : null;
	const app = { fileManager: { processFrontMatter: (
		file: { basename: string },
		change: (data: unknown) => void
	) => {
		change(notes[file.basename]);
		return Promise.resolve();
	},},metadataCache: {
		getFileCache: (file: { basename: string }) => ({ frontmatter: notes[file.basename] }),
		getFirstLinkpathDest: fileOf,
	},} as unknown as App;
	return {
		app,
		notes
	};
}

/** Runs the claim for a new owner. */
function claimRing(app: App, owner: string, rule = claim) {
	const source = {
		filename: owner,
		fieldValue: () => ['[[Ring]]']
	} as unknown as ClassInstance;
	const plan = planAccession(
		app,
		source,
		owner,
		new Set(['possessions']),
		[rule]
	);
	return applyAccession(
		app,
		plan
	);
}

describe('transfer', () => {
	it('moves the item, releases the old owner, and records the chain', async () => {
		const {
			app,
			notes
		} = vault();

		const result = await claimRing(
			app,
			'Bilbo'
		);
		notes.Bilbo = { possessions: ['[[Ring]]'] };
		await claimRing(
			app,
			'Frodo'
		);

		expect(notes.Ring?.possessor).toBe('[[Frodo]]');
		expect(notes.Ring?.['former-possessors']).toEqual([
			'[[Smeagol]]',
			'[[Bilbo]]'
		]);
		expect(notes.Smeagol?.possessions).toEqual(['[[Fish]]']);
		expect(notes.Bilbo.possessions).toEqual([]);
		expect(result.transferred).toHaveLength(1);
	});

	it('does not record a previous value that names no note', async () => {
		const {
			app,
			notes
		} = vault();
		notes.Ring = {
			class: 'artifact',
			possessor: 'a stranger'
		};

		await claimRing(
			app,
			'Bilbo'
		);

		expect(notes.Ring.possessor).toBe('[[Bilbo]]');
		expect(notes.Ring['former-possessors']).toBeUndefined();
	});

	it('changes nothing when the record field is not a list', async () => {
		const {
			app,
			notes
		} = vault();
		notes.Ring = {
			'class': 'artifact',
			'possessor': '[[Smeagol]]',
			'former-possessors': 'text'
		};

		const result = await claimRing(
			app,
			'Bilbo'
		);

		expect(result.failed[0]?.reason).toContain('is not a list');
		expect(notes.Ring.possessor).toBe('[[Smeagol]]');
	});

	it('reports a transfer whose release fails', async () => {
		const {
			app,
			notes
		} = vault();
		notes.Smeagol = { possessions: 'text' };

		const result = await claimRing(
			app,
			'Bilbo'
		);

		expect(result.failed[0]?.reason).toContain('was transferred, but not removed');
	});

	it('leaves the owner in place without onConflict', async () => {
		const {
			app,
			notes
		} = vault();

		await claimRing(
			app,
			'Bilbo',
			{
				...claim,
				onConflict: undefined
			}
		);

		expect(notes.Ring?.possessor).toBe('[[Smeagol]]');
	});

	it('rejects onConflict on a list rule', () => {
		expect(() => assertAccessionRules(
			[{
				...claim,
				cardinality: 'many'
			}],
			'Person'
		)).toThrow('needs cardinality');
	});
});
