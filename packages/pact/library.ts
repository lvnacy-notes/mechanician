/** @file The public types of the Library module. */
import type { App } from 'obsidian';

/** One contributor's name parts, each empty when the Author note lacks it. */
export interface ContributorName {
	first: string;
	last: string;
	prefix: string;
	suffix: string;
}

/** The resolved bibliographic data a citation formatter renders. */
export interface CitationFields {
	authors?: ContributorName[];
	collections?: string[];
	commissioningBody?: string;
	degree?: string;
	deliveryDate?: string;
	edition?: string;
	editors?: ContributorName[];
	event?: string;
	format?: string;
	institution?: string;
	interviewee?: ContributorName[];
	interviewer?: ContributorName[];
	issue?: string;
	pageRange?: string;
	parentWork?: string;
	periodical?: string;
	placeOfPublication?: string;
	publisher?: string;
	referenceWork?: string;
	reportNumber?: string;
	subjectWork?: string;
	title: string;
	translators?: ContributorName[];
	volume?: string;
	year: string;
}

/** The unresolved bibliographic data of a note, with each link as written. */
export interface CitationInput {
	authors?: string[];
	collections?: string[];
	commissioningBody?: string;
	degree?: string;
	deliveryDate?: string;
	edition?: string;
	editors?: string[];
	event?: string;
	format?: string;
	institution?: string;
	interviewee?: string[];
	interviewer?: string[];
	issue?: string;
	pageRange?: string;
	parentWork?: string;
	periodical?: string;
	placeOfPublication?: string;
	publisher?: string;
	referenceWork?: string[];
	reportNumber?: string;
	subjectWork?: string;
	title: string;
	translators?: string[];
	volume?: string;
	year: string;
}

/** The note a citation is computed for. */
export interface CitationRequest {
	app: App;
	classValue: string;
	fields: CitationInput;
	folder: string;
	path: string;
}

/** A citation style the engine renders. */
export type CitationStyle = 'apa' | 'chicago-author-date' | 'mla';

/** The periodical data an Article takes from its Collection. */
export interface CollectionFields {
	issue: string;
	periodical: string;
	volume: string;
}
