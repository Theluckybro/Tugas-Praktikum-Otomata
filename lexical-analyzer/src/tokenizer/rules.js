/**
 * Token categories
 */
export const CATEGORY = {
  KEYWORD:    'Keyword',
  OPERATOR:   'Operator/Delimiter',
  IDENTIFIER: 'Identifier',
  NUMBER:     'Number Literal',
  STRING:     'String Literal',
  COMMENT:    'Comment',
  MATH_EXPR:  'Math Expression',
  UNKNOWN:    'Unknown',
}

/**
 * Keywords per language
 */
export const KEYWORDS = {
  c: new Set([
    'auto','break','case','char','const','continue','default','do','double',
    'else','enum','extern','float','for','goto','if','inline','int','long',
    'register','restrict','return','short','signed','sizeof','static','struct',
    'switch','typedef','union','unsigned','void','volatile','while','include',
    'define','ifdef','ifndef','endif','pragma',
  ]),
  java: new Set([
    'abstract','assert','boolean','break','byte','case','catch','char','class',
    'const','continue','default','do','double','else','enum','extends','final',
    'finally','float','for','goto','if','implements','import','instanceof','int',
    'interface','long','native','new','package','private','protected','public',
    'return','short','static','strictfp','super','switch','synchronized','this',
    'throw','throws','transient','try','void','volatile','while','true','false','null',
  ]),
  python: new Set([
    'False','None','True','and','as','assert','async','await','break','class',
    'continue','def','del','elif','else','except','finally','for','from',
    'global','if','import','in','is','lambda','nonlocal','not','or','pass',
    'raise','return','try','while','with','yield','print','input','range',
    'len','type','int','float','str','list','dict','set','tuple',
  ]),
}

/**
 * DFA-based tokenizer rules — ordered by priority.
 * Each rule: { type, category, regex }
 * regex must use sticky flag (y) or be applied at current pos.
 */
export const TOKEN_RULES = [
  // Block comment  /* ... */
  { type: 'block_comment',  category: CATEGORY.COMMENT,    regex: /\/\*[\s\S]*?\*\//y },
  // Line comment  // ...
  { type: 'line_comment',   category: CATEGORY.COMMENT,    regex: /\/\/[^\n]*/y },
  // Python/shell line comment  # ...
  { type: 'hash_comment',   category: CATEGORY.COMMENT,    regex: /#[^\n]*/y },
  // String double-quoted  "..."  (with escape sequences)
  { type: 'string_dq',      category: CATEGORY.STRING,     regex: /"(?:[^"\\]|\\.)*"/y },
  // String single-quoted  '...'
  { type: 'string_sq',      category: CATEGORY.STRING,     regex: /'(?:[^'\\]|\\.)*'/y },
  // Float literal
  { type: 'float',          category: CATEGORY.NUMBER,     regex: /\d+\.\d+([eE][+-]?\d+)?/y },
  // Integer literal (hex, oct, bin, dec)
  { type: 'integer',        category: CATEGORY.NUMBER,     regex: /0[xX][0-9a-fA-F]+|0[bB][01]+|0[oO][0-7]+|\d+/y },
  // Identifier / keyword  (resolved after match)
  { type: 'word',           category: CATEGORY.IDENTIFIER, regex: /[A-Za-z_]\w*/y },
  // Multi-char operators
  { type: 'operator',       category: CATEGORY.OPERATOR,   regex: /->|=>|::|<<=|>>=|<<|>>|<=|>=|==|!=|\+=|-=|\*=|\/=|%=|&=|\|=|\^=|&&|\|\||[+\-*/%=<>!&|^~?:]/y },
  // Delimiters / punctuation
  { type: 'delimiter',      category: CATEGORY.OPERATOR,   regex: /[{}()\[\];,.<>@]/y },
  // Whitespace (skipped, but tracked for line counting)
  { type: 'whitespace',     category: null,                regex: /[ \t\r]+/y },
  // Newline
  { type: 'newline',        category: null,                regex: /\n/y },
  // Preprocessor directive  #include, #define …  (fallback for C)
  { type: 'preprocessor',   category: CATEGORY.KEYWORD,    regex: /#\w+/y },
]
