# Lexical Analyzer — Praktikum Otomata

Web-based DFA tokenizer for C, Java, and Python source code.

## How to Run

```bash
npm install
npm run dev
```

Then open http://localhost:5173

## Features
- Tokenizes C, Java, Python, or generic source code
- DFA/Regex-based scanning engine
- Token categories: Keyword, Operator/Delimiter, Identifier, Number Literal, String Literal, Comment
- Displays line & column position per token
- Filter tokens by category, search by value
- Upload source file (auto-detects language from extension)
- Export token list as CSV
- Interactive DFA state diagram (bonus)

## Supported Languages
| Language | Extensions |
|----------|------------|
| C / C++  | .c, .h     |
| Java     | .java      |
| Python   | .py        |
| Generic  | any text   |

## Automata Design
The tokenizer implements a hand-coded DFA using JavaScript's sticky RegExp flag (`/y`).
Rules are evaluated in priority order at each position in the source string:
1. Block comments `/* */`
2. Line comments `//`, `#`
3. String literals `"..."`, `'...'`
4. Float literals (digits + `.` + digits)
5. Integer literals
6. Identifiers / Keywords (resolved by lookup table per language)
7. Multi-character operators (`==`, `!=`, `<=`, `>=`, `->`, etc.)
8. Single-character delimiters
9. Whitespace (skipped)
10. Unknown (error token)
