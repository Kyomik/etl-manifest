# ManifestFlow architecture

## Current boundary

The application is organized by capability rather than by technical file type:

```text
app/                         Next.js routes and HTTP adapter
components/manifest/         workflow UI components
features/manifest/domain/    business types and mapping rules
features/manifest/application/ use cases and input parsing
features/manifest/infrastructure/ Excel readers and template writer
assets/                      approved input/template fixtures
```

`ProcessManifest` depends on `ManifestReader` and `ManifestTemplateWriter`, not on SheetJS or ExcelJS. This keeps the use case replaceable and makes the core flow testable with in-memory adapters.

## Processing flow

```text
Browser -> POST /api/manifest/process -> parse settings
       -> read source rows -> apply mapping rules -> write approved template
       -> download .xlsx
```

The request is intentionally stateless. No uploaded file is persisted by the application.

## Scale boundary

The synchronous route is appropriate for the current small-team workflow and a 20 MB limit. If processing time or file size grows, preserve the same `ProcessManifest` use case and replace the HTTP adapter with:

```text
upload -> create job -> worker executes use case -> object storage -> status/download
```

That migration should not require changing mapping rules or Excel adapters.

## Design decisions

- Mapping is table-driven in `domain/field-rules.ts`.
- Web `FormData` parsing stays in the application boundary, not the domain.
- ExcelJS and SheetJS stay in infrastructure.
- The UI uses small workflow components and shared `Button`/`Card` primitives.
