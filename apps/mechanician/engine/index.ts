/** @file The public surface of the engine layer. */

// Accession
export * from './accession/AccessionError';
export * from './accession/apply';
export * from './accession/plan';
export * from './accession/validate-rule';

// Containers
export * from './containers/resolve-container';
export * from './containers/visibility';

// Errors
export * from './errors/note-created';
export * from './errors/report';

// Frontmatter
export * from './frontmatter/build-frontmatter-block';
export * from './frontmatter/merge-link';
export * from './frontmatter/note-identity';
export * from './frontmatter/read-frontmatter';

// Pipeline
export * from './pipeline/class-static';
export * from './pipeline/compose-fields';
export * from './pipeline/create-note';
export * from './pipeline/note-path';
export * from './pipeline/report-skips';
export * from './pipeline/run-accession';

// Registry
export * from './registry/ClassRegistry';
export * from './registry/guards';

// Resolution
export * from './resolution/assert-link-resolves';
export * from './resolution/resolve-note-file';

// Scaffold
export * from './scaffold/apply-changes';
export * from './scaffold/ChangesModal';
export * from './scaffold/dashboard-regions';
export * from './scaffold/plan-note';
export * from './scaffold/repair-frontmatter';

// Schema
export * from './schema/load-schema';
export * from './schema/merge-order';
export * from './schema/parse-schema';
export * from './schema/render-schema-note';