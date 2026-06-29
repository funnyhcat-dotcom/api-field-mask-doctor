# api-field-mask-doctor

A zero-dependency CLI that audits API docs for sparse fields, field masks, `include`, and `expand` behavior.

It helps API teams document partial responses clearly: exact syntax, allowed fields, nested paths, default fields, required fields, relationship expansion, validation errors, permissions, pagination consistency, cache behavior, SDK/OpenAPI behavior, and examples.

## Quickstart

```bash
npx api-field-mask-doctor docs/fields.md
```

## Usage

```text
api-field-mask-doctor <file.md> [--min-score 80] [--json] [--expect-fail]
```

## Options

| Option | Default | Description |
|---|---:|---|
| `--min-score <0-100>` | `80` | Minimum score needed for exit code 0. |
| `--json` | `false` | Print machine-readable output. |
| `--expect-fail` | `false` | Invert exit status for bad fixture tests. |
| `--help` | `false` | Print help. |

## Checks

- sparse field / field mask / include / expand scope
- exact query syntax
- allowed fields and schema discovery
- nested path behavior
- default fields
- required / always-returned fields
- relationship include/expand behavior
- validation errors
- performance limits
- permissions and sensitive fields
- pagination and caching consistency
- request/response examples
- SDK/OpenAPI generated-client behavior

## CI usage

```yaml
- name: Audit API field mask docs
  run: npx api-field-mask-doctor docs/fields.md --min-score 85
```

## Examples

```bash
node bin/api-field-mask-doctor.js examples/good.md --min-score 90
node bin/api-field-mask-doctor.js examples/bad.md --min-score 90 --expect-fail
```

## Exit codes

| Code | Meaning |
|---:|---|
| 0 | Score met the threshold. |
| 1 | Score was below the threshold. |
| 2 | Missing file, invalid option, or unreadable file. |

## Development

```bash
npm test
npm run check
```

## License

MIT
