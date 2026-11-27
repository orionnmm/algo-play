import type { LanguageId } from '../types/learning';

const KEYWORDS: Record<LanguageId, Set<string>> = {
  go: new Set([
    'func', 'for', 'if', 'else', 'return', 'var', 'const', 'type', 'struct',
    'range', 'len', 'append', 'make', 'nil', 'true', 'false', 'break', 'continue', 'package', 'import'
  ]),
  java: new Set([
    'public', 'private', 'static', 'void', 'class', 'new', 'return', 'if', 'else',
    'for', 'while', 'boolean', 'true', 'false', 'null', 'break', 'continue', 'final', 'import'
  ]),
  csharp: new Set([
    'public', 'private', 'static', 'void', 'class', 'new', 'return', 'if', 'else',
    'for', 'foreach', 'while', 'var', 'bool', 'true', 'false', 'null', 'break', 'continue', 'using'
  ])
};

const TYPES: Record<LanguageId, Set<string>> = {
  go: new Set(['int', 'string', 'bool', 'Node', 'Edge', 'Item', '[]int', 'map']),
  java: new Set([
    'int', 'String', 'Integer', 'List', 'ArrayList', 'LinkedList', 'Stack', 'Queue',
    'ArrayDeque', 'HashMap', 'HashSet', 'PriorityQueue', 'Node', 'Edge', 'Arrays', 'Math', 'Collections'
  ]),
  csharp: new Set([
    'int', 'string', 'List', 'Stack', 'Queue', 'Dictionary', 'HashSet', 'PriorityQueue',
    'LinkedList', 'Node', 'Edge', 'Array', 'Math', 'Tuple'
  ])
};

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function highlightLine(line: string, lang: LanguageId): string {
  if (!line) return '&nbsp;';

  const kw = KEYWORDS[lang];
  const tp = TYPES[lang];

  let out = '';
  let i = 0;

  while (i < line.length) {
    // Line comment //
    if (line[i] === '/' && line[i + 1] === '/') {
      out += `<span class="tok-comment">${escapeHtml(line.slice(i))}</span>`;
      break;
    }

    // String literal "..." or '...'
    if (line[i] === '"' || line[i] === "'") {
      const quote = line[i];
      let j = i + 1;
      while (j < line.length && line[j] !== quote) {
        if (line[j] === '\\' && j + 1 < line.length) j += 2;
        else j++;
      }
      if (j < line.length) j++;
      out += `<span class="tok-string">${escapeHtml(line.slice(i, j))}</span>`;
      i = j;
      continue;
    }

    // Number literal
    if (/[0-9]/.test(line[i]) && (i === 0 || !/[A-Za-z0-9_]/.test(line[i - 1]))) {
      let j = i;
      while (j < line.length && /[0-9.]/.test(line[j])) j++;
      out += `<span class="tok-number">${escapeHtml(line.slice(i, j))}</span>`;
      i = j;
      continue;
    }

    // Identifier / keyword / type / function call
    if (/[A-Za-z_]/.test(line[i])) {
      let j = i;
      while (j < line.length && /[A-Za-z0-9_]/.test(line[j])) j++;
      const word = line.slice(i, j);
      const nextChar = line[j];
      if (kw.has(word)) {
        out += `<span class="tok-kw">${escapeHtml(word)}</span>`;
      } else if (tp.has(word)) {
        out += `<span class="tok-type">${escapeHtml(word)}</span>`;
      } else if (nextChar === '(') {
        out += `<span class="tok-fn">${escapeHtml(word)}</span>`;
      } else {
        out += escapeHtml(word);
      }
      i = j;
      continue;
    }

    // Operators / punctuation
    if (/[=<>!+\-*/%&|:]+/.test(line[i])) {
      let j = i;
      while (j < line.length && /[=<>!+\-*/%&|:]+/.test(line[j]) && !(line[j] === '/' && line[j + 1] === '/')) {
        j++;
      }
      out += `<span class="tok-op">${escapeHtml(line.slice(i, j))}</span>`;
      i = j;
      continue;
    }

    out += escapeHtml(line[i]);
    i++;
  }

  return out;
}
