/** @file Formats MLA 9th edition citations. */
import type { CitationFields, ContributorName } from '@lvnacy/mechanician-pact';

import {
	editionLabel,
	isoDate,
	pageLabel
} from './elements';
import {
	formatNameInverted,
	formatNameNormal,
	joinNamesNormal
} from './name-format';
import {
	italic,
	quoteTitle,
	sentence
} from './punctuation';

const DEGREE_LABELS: Record<string, string> = {
	Doctoral: 'PhD dissertation',
	'Master\'s': 'master\'s thesis'
};
const MONTHS = [
	'Jan.',
	'Feb.',
	'Mar.',
	'Apr.',
	'May',
	'June',
	'July',
	'Aug.',
	'Sept.',
	'Oct.',
	'Nov.',
	'Dec.'
];

/** Cites an article in its periodical. */
export function formatArticle(fields: CitationFields): string {
	return entry(
		fields,
		quoteTitle(fields.title),
		[
			[
				italic(fields.periodical),
				fields.volume ? `vol. ${ fields.volume }` : '',
				fields.issue ? `no. ${ fields.issue }` : '',
				fields.year,
				pageLabel(fields.pageRange)
			]
		]
	);
}

/** Cites a chapter of a parent work. */
export function formatChapter(fields: CitationFields): string {
	return part(fields, fields.parentWork);
}

/** Cites a standalone volume; a periodical issue has no citation. */
export function formatCollection(fields: CitationFields): string {
	return fields.periodical ? '' : book(fields);
}

/** Cites an entry of a reference work. */
export function formatEntry(fields: CitationFields): string {
	return part(fields, fields.referenceWork);
}

/** Cites an essay, as part of its collection when it has one. */
export function formatEssay(fields: CitationFields): string {
	const container = fields.collections?.[0];
	return container ? part(fields, container) : book(fields);
}

/** Cites an interview, with the interviewee in the author position. */
export function formatInterview(fields: CitationFields): string {
	const { interviewer = [] } = fields;

	return entry(
		{
			...fields,
			authors: fields.interviewee,
			editors: []
		},
		quoteTitle(fields.title),
		[
			[interviewer.length > 0 ? `Interview by ${ names(interviewer) }` : ''],
			[italic(fields.collections?.[0]), fields.year]
		]
	);
}

/** Cites a lecture by its delivery date. */
export function formatLecture(fields: CitationFields): string {
	const delivered = isoDate(fields.deliveryDate);
	const date = delivered
		? `${ delivered.day } ${ MONTHS[delivered.month] } ${ delivered.year }`
		: fields.deliveryDate;

	return entry(
		fields,
		quoteTitle(fields.title),
		[[fields.event, date === undefined || date === '' ? fields.year : date], ['Lecture']]
	);
}

/** Cites a monograph. */
export function formatMonograph(fields: CitationFields): string {
	return book(fields);
}

/** Cites a recording with its format. */
export function formatRecord(fields: CitationFields): string {
	const container = fields.collections?.[0];
	return container ? part(
		fields,
		container,
		fields.format
	) : book(fields, fields.format);
}

/** Cites a report, by its commissioning body when unsigned. */
export function formatReport(fields: CitationFields): string {
	const signed = (fields.authors?.length ?? 0) > 0;
	const number = fields.reportNumber ? `Report No. ${ fields.reportNumber }` : '';

	return entry(
		fields,
		italic(fields.title),
		[[
			number,
			fields.publisher,
			fields.year
		]],
		signed ? undefined : fields.commissioningBody
	);
}

/** Cites a review of a work. */
export function formatReview(fields: CitationFields): string {
	return entry(
		fields,
		quoteTitle(fields.title),
		[
			[fields.subjectWork ? `Review of ${ italic(fields.subjectWork) }` : ''],
			[italic(fields.collections?.[0]), fields.year]
		]
	);
}

/** Cites a thesis with its degree and institution. */
export function formatThesis(fields: CitationFields): string {
	const degree = fields.degree && (DEGREE_LABELS[fields.degree] ?? fields.degree);

	return entry(
		fields,
		italic(fields.title),
		[[fields.year], [fields.institution, degree]]
	);
}

/** Joins a whole author list by the MLA rule. */
export function joinAuthorsMLA(authors: ContributorName[]): string {
	const [first, second] = authors;
	if (!first) {
		return '';
	}
	const lead = formatNameInverted(first);
	if (authors.length > 2) {
		return `${ lead }, et al.`;
	}
	return second ? `${ lead }, and ${ formatNameNormal(second) }` : lead;
}

/** Cites a work that stands alone. */
function book(
	fields: CitationFields,
	format?: string
): string {
	const {
		authors = [],
		editors = [],
		translators = []
	} = fields;

	return entry(
		fields,
		italic(fields.title),
		[
			[
				translators.length > 0 ? `translated by ${ names(translators) }` : '',
				authors.length > 0 && editors.length > 0 ? `edited by ${ names(editors) }` : '',
				editionLabel(fields.edition),
				format,
				fields.publisher,
				fields.year
			]
		]
	);
}

/** Orders an entry, led by its title when there is no author. */
function entry(
	fields: CitationFields,
	title: string,
	groups: (string | undefined)[][],
	author?: string
): string {
	const { authors = [], editors = [] } = fields;
	const edited = editors.length > 0
		? `${ joinAuthorsMLA(editors) }, ${ editors.length > 1 ? 'editors' : 'editor' }`
		: '';
	const lead = author ?? (authors.length > 0 ? joinAuthorsMLA(authors) : edited);
	const sentences = groups.map((group) => {
		const text = group.filter(Boolean).join(', ');
		return sentence(text.charAt(0).toUpperCase() + text.slice(1));
	});

	return [
		sentence(lead),
		sentence(title),
		...sentences
	].filter(Boolean).join(' ');
}

/** Lists contributors other than the authors. */
function names(contributors: ContributorName[]): string {
	const [first] = contributors;
	return contributors.length > 2 && first
		? `${ formatNameNormal(first) } et al.`
		: joinNamesNormal(contributors);
}

/** Cites a work held within another. */
function part(
	fields: CitationFields,
	container: string | undefined,
	format?: string
): string {
	const { editors = [], translators = [] } = fields;

	return entry(
		{ ...fields, editors: [] },
		quoteTitle(fields.title),
		[
			[
				italic(container),
				translators.length > 0 ? `translated by ${ names(translators) }` : '',
				editors.length > 0 ? `edited by ${ names(editors) }` : '',
				editionLabel(fields.edition),
				format,
				fields.publisher,
				fields.year,
				pageLabel(fields.pageRange)
			]
		]
	);
}
