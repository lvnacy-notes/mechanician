/** @file The fakes the tests share. */
import {
	parseYaml,
	stringifyYaml,
	type TFile
} from 'obsidian';
import type {
	AccessionRule,
	ClassInstance,
	ClassStatic,
	FrontmatterValue
} from '@lvnacy/mechanician-pact';
import { App, Notice } from 'obsidian-test-mocks/obsidian';
import { vi } from 'vitest';

/** What a test may set on a note object. */
export interface NoteOverrides {
	body?: string;
	fields?: Record<string, FrontmatterValue>;
	filename?: string;
	folder?: string;
	postCreate?: (file: TFile) => Promise<void>;
	rules?: AccessionRule[];
}

/**
 * Builds an app over an in-memory vault.
 * @param notes The frontmatter of each note, keyed by path without `.md`.
 * @returns The app.
 */
export function buildApp(notes: Record<string, Record<string, unknown>> = {}) {
	const files = Object.fromEntries(Object.entries(notes)
		.map(([
			name,
			frontmatter
		]) => [`${ name }.md`, `---\n${ stringifyYaml(frontmatter) }---\n`]));

	return App.createConfigured__({ files }).asOriginalType__();
}

/**
 * Builds a class satisfying the static contract.
 * @param overrides The static members to replace.
 * @returns The class.
 */
export function buildClass(overrides: Record<string, unknown> = {}): ClassStatic {
	function Sample() {
		return undefined;
	}

	return Object.assign(
		Sample,
		{
			accessionRules: () => [],
			categoryOptions: () => null,
			classValue: 'sample',
			fieldLayout: () => [{ key: 'link' }],
			resolveFolder: () => Promise.resolve('')
		},
		overrides
	) as unknown as ClassStatic;
}

/**
 * Builds a note object whose layout is the keys of its fields.
 * @param overrides The parts of the note to set.
 * @returns The note object.
 */
export function buildNote(overrides: NoteOverrides = {}): ClassInstance {
	const {
		body = '',
		fields = { class: 'scene' },
		filename = 'New',
		folder = '',
		postCreate = () => Promise.resolve(),
		rules = []
	} = overrides;

	class Note {
		static accessionRules = () => rules;
		static classValue = 'note';
		static fieldLayout = () => Object.keys(fields).map((key) => ({ key }));
		filename = filename;
		folder = folder;
		fieldValue = (key: string) => fields[key];
		getBody = () => body;
		postCreate = postCreate;
	}

	return new Note();
}

/**
 * Builds a lenient list rule pushing the new note into `related`.
 * @param overrides The parts of the rule to replace.
 * @returns The rule.
 */
export function buildRule(overrides: Partial<AccessionRule> = {}): AccessionRule {
	return {
		cardinality: 'many',
		from: ['link'],
		id: 'rule',
		strict: false,
		targetClass: ['scene'],
		targetField: 'related',
		values: 'self',
		...overrides
	};
}

/**
 * Returns a note that must exist.
 * @param app The app.
 * @param name The path without `.md`.
 * @returns The note.
 */
export function fileOf(
	app: ReturnType<typeof buildApp>,
	name: string
): TFile {
	const file = app.vault.getFileByPath(`${ name }.md`);
	if (!file) {
		throw new Error(`The test vault has no note "${ name }".`);
	}
	return file;
}

/**
 * Reads a note's frontmatter from the vault.
 * @param app The app.
 * @param name The path without `.md`.
 * @returns The frontmatter.
 */
export async function readNote(
	app: ReturnType<typeof buildApp>,
	name: string
): Promise<Record<string, unknown>> {
	const content = await app.vault.read(fileOf(app, name));
	const yaml = /^---\n([\s\S]*?)\n?---/.exec(content)?.[1] ?? '';
	return parseYaml(yaml) as Record<string, unknown>;
}

/**
 * Records the Notices shown from this call on.
 * @returns A function returning their messages.
 */
export function watchNotices(): () => string[] {
	const spy = vi.spyOn(Notice.prototype, 'constructor__');
	return () => spy.mock.calls
		.map(([message]) => typeof message === 'string' ? message : message.textContent);
}