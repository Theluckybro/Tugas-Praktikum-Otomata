import { TOKEN_RULES, KEYWORDS, CATEGORY } from './rules.js'

/**
 * Run the DFA-based lexer on source code.
 * @param {string} source  - raw source code
 * @param {'c'|'java'|'python'|'generic'} lang - target language
 * @returns {Array<{id, value, type, category, line, col}>}
 */
export function tokenize(source, lang = 'c') {
  const keywords = KEYWORDS[lang] ?? new Set()
  const tokens = []
  let pos = 0
  let line = 1
  let lineStart = 0
  let id = 0

  while (pos < source.length) {
    let matched = false

    for (const rule of TOKEN_RULES) {
      rule.regex.lastIndex = pos
      const m = rule.regex.exec(source)
      if (!m) continue

      const value = m[0]
      const col = pos - lineStart + 1

      if (rule.type === 'newline') {
        line++
        lineStart = pos + 1
        pos += value.length
        matched = true
        break
      }

      if (rule.category === null) {
        // whitespace — skip, no token
        pos += value.length
        matched = true
        break
      }

      let category = rule.category
      let type = rule.type

      // Resolve keyword vs identifier
      if (type === 'word') {
        if (keywords.has(value)) {
          category = CATEGORY.KEYWORD
          type = 'keyword'
        } else {
          type = 'identifier'
        }
      }

      tokens.push({
        id: ++id,
        value,
        type,
        category,
        line,
        col,
      })

      // Track newlines inside multi-line tokens (block comments, strings)
      for (const ch of value) {
        if (ch === '\n') {
          line++
          lineStart = pos + value.indexOf(ch, lineStart) + 1
        }
      }

      pos += value.length
      matched = true
      break
    }

    if (!matched) {
      // Unknown character
      tokens.push({
        id: ++id,
        value: source[pos],
        type: 'unknown',
        category: CATEGORY.UNKNOWN,
        line,
        col: pos - lineStart + 1,
      })
      pos++
    }
  }

  return tokens
}

/**
 * Detect language from file extension.
 */
export function detectLang(filename) {
  if (!filename) return 'generic'
  const ext = filename.split('.').pop().toLowerCase()
  if (ext === 'c' || ext === 'h') return 'c'
  if (ext === 'java') return 'java'
  if (ext === 'py') return 'python'
  return 'generic'
}
