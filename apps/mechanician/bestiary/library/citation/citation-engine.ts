/** @file Resolves a note's bibliographic links and renders its citation. */
import type { App } from 'obsidian';
import type {
	CitationFields,
	CitationInput,
	CitationRequest,
	CitationStyle
} from '@lvnacy/mechanician-pact';

import * as apa from './apa';
import * as chicago from './chicago';
import * as mla from './mla';
import { resolveAuthors } from './resolve-authors';
import { resolveCollectionFields } from './resolve-collection-fields';
import { resolveNoteTitle, resolveNoteTitles } from './resolve-titles';
import { readFrontmatter } from '../../../engine';
import { resolveLibraryNote } from '../jigs/resolve-library-note';

type Formatter = (fields: CitationFields) => string;

export const FORMATTERS: Record<CitationStyle, Record<string, Formatter>> = {
	apa: formattersOf(apa),
	'chicago-author-date': formattersOf(chicago),
	mla: formattersOf(mla)
};

/**
 * Renders the citation of a note in its library's style.
 *
 * @param request - The note being cited.
 * @returns The citation.
 */
export function computeCitation(request: CitationRequest): string {
	const {
		app,
		classValue,
		fields,
		folder,
		path
	} = request;
	const style = resolveCitationStyle(app, folder);
	const formatter = FORMATTERS[style][classValue];
	if (!formatter) {
		throw new Error(`No ${ style } formatter for class "${ classValue }".`);
	}

	return formatter(resolveFields(
		app,
		path,
		classValue,
		fields
	));
}

/**
 * Reads the citation style of the enclosing library.
 *
 * @param app - The Obsidian app.
 * @param folder - The folder of the note being cited.
 * @returns The style.
 */
export function resolveCitationStyle(
	app: App,
	folder: string
): CitationStyle {
	const libraryNote = resolveLibraryNote(app, folder);
	const style = readFrontmatter(app, libraryNote)['citation-style'];
	if (typeof style !== 'string' || !Object.prototype.hasOwnProperty.call(FORMATTERS, style)) {
		throw new Error(`Library note "${ libraryNote.path }" has no supported citation-style.`);
	}
	return style as CitationStyle;
}

/**
 * Lists a style module's formatters by class value.
 *
 * @param style - The style module.
 * @returns The formatters.
 */
function formattersOf(style: typeof apa | typeof chicago | typeof mla): Record<string, Formatter> {
	return {
		article: style.formatArticle,
		chapter: style.formatChapter,
		collection: style.formatCollection,
		entry: style.formatEntry,
		essay: style.formatEssay,
		interview: style.formatInterview,
		lecture: style.formatLecture,
		monograph: style.formatMonograph,
		record: style.formatRecord,
		report: style.formatReport,
		review: style.formatReview,
		thesis: style.formatThesis
	};
}

/**
 * Replaces each link in a note's bibliographic data with what it names.
 *
 * @param app - The Obsidian app.
 * @param path - The path of the note being cited.
 * @param classValue - The note's class.
 * @param fields - The unresolved data.
 * @returns The resolved data.
 */
function resolveFields(
	app: App,
	path: string,
	classValue: string,
	fields: CitationInput
): CitationFields {
	const title = (link: string | undefined): string | undefined => link
		? resolveNoteTitle(
			app,
			path,
			link
		)
		: link;
	const names = (links: string[] | undefined) => resolveAuthors(
		app,
		path,
		links
	);
	const firstCollection = fields.collections?.[0];

	return {
		...fields,
		authors: names(fields.authors),
		collections: resolveNoteTitles(
			app,
			path,
			fields.collections
		),
		commissioningBody: title(fields.commissioningBody),
		editors: names(fields.editors),
		institution: title(fields.institution),
		interviewee: names(fields.interviewee),
		interviewer: names(fields.interviewer),
		parentWork: title(fields.parentWork),
		periodical: title(fields.periodical),
		referenceWork: title(fields.referenceWork?.[0]),
		subjectWork: title(fields.subjectWork),
		translators: names(fields.translators),
		...(classValue === 'article' && firstCollection
			? resolveCollectionFields(
				app,
				path,
				firstCollection
			)
			: {})
	};
}
