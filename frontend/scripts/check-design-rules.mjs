// Design rules for Svelte markup, run as part of `pnpm lint`:
// - colours come from the Tailwind palette or src/app.scss, never as hex/rgb literals or bracket colours;
// - route screens compose components from src/lib/components instead of styling <button>/<input> inline.
// <script> blocks are skipped: their colour values are data (canvas paint, group and stat tints), not styling.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const src = join(root, 'src');

const svelteFiles = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) {
      return svelteFiles(path);
    }
    return path.endsWith('.svelte') ? [path] : [];
  });

// Blank out a block but keep its newlines, so reported line numbers stay right.
const blank = (text, pattern) => text.replace(pattern, (block) => block.replace(/[^\n]/g, ' '));

const lineOf = (text, index) => text.slice(0, index).split('\n').length;

const colourRules = [
  { pattern: /(?<![\w&{])#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b/g, what: 'hex colour literal' },
  { pattern: /\brgba?\(/g, what: 'rgb() colour literal' },
  { pattern: /-\[(?:#|rgb)/g, what: 'Tailwind bracket colour' }
];

// The end of a tag, skipping `>` inside quotes and {expressions} such as arrow functions.
const tagEnd = (text, start) => {
  let depth = 0;
  let quote = null;
  for (let i = start; i < text.length; i++) {
    const c = text[i];
    if (quote) {
      if (c === quote) {
        quote = null;
      }
    } else if (c === '{') {
      depth++;
    } else if (c === '}') {
      depth--;
    } else if (depth === 0 && (c === '"' || c === "'")) {
      quote = c;
    } else if (depth === 0 && c === '>') {
      return i;
    }
  }
  return text.length;
};

// Screens not yet moved to components; drop an entry once its screen is.
const componentRuleExempt = new Set([join('src', 'routes', '+page.svelte')]);

const problems = [];

for (const file of svelteFiles(src)) {
  const name = relative(root, file);
  const markup = blank(readFileSync(file, 'utf8'), /<script\b[\s\S]*?<\/script>/g);

  for (const { pattern, what } of colourRules) {
    for (const match of markup.matchAll(pattern)) {
      problems.push(
        `${name}:${lineOf(markup, match.index)}: ${what} "${match[0]}"; use a palette class or src/app.scss`
      );
    }
  }

  if (name.startsWith(`src${sep}routes${sep}`) && !componentRuleExempt.has(name)) {
    const template = blank(markup, /<style\b[\s\S]*?<\/style>/g);
    for (const match of template.matchAll(/<(button|input)\b/g)) {
      const attributes = template.slice(match.index, tagEnd(template, match.index));
      if (/\sclass(?:\s*=|:)/.test(attributes)) {
        const tag = match[1];
        problems.push(`${name}:${lineOf(template, match.index)}: styled <${tag}> in a screen; use src/lib/components`);
      }
    }
  }
}

if (problems.length > 0) {
  console.error(problems.join('\n'));
  console.error(`\n${problems.length} design rule violation(s).`);
  process.exit(1);
}

console.log('Design rules: OK');
