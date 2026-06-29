#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { auditFieldMaskDocs, formatReport, parseArgs } from '../src/index.js';

function main(argv) {
  let options;
  try { options = parseArgs(argv); } catch (error) { console.error(error.message); return 2; }
  if (options.help) {
    console.log(`api-field-mask-doctor

Usage:
  api-field-mask-doctor <file.md> [--min-score 80] [--json] [--expect-fail]

Checks API docs for sparse fields / field masks / include / expand clarity:
  - fields syntax, nested paths, allowed fields, defaults, validation errors
  - expand/include relationship loading, performance notes, examples

Examples:
  api-field-mask-doctor docs/fields.md
  api-field-mask-doctor README.md --min-score 90 --json`);
    return 0;
  }
  if (!options.file) { console.error('Missing file. Run: api-field-mask-doctor <file.md>'); return 2; }
  let text;
  try { text = readFileSync(resolve(options.file), 'utf8'); } catch (error) { console.error(`Cannot read ${options.file}: ${error.message}`); return 2; }
  const report = auditFieldMaskDocs(text, options);
  console.log(options.json ? JSON.stringify(report, null, 2) : formatReport(report));
  const passed = report.score >= options.minScore;
  if (options.expectFail) return passed ? 1 : 0;
  return passed ? 0 : 1;
}
process.exitCode = main(process.argv.slice(2));
