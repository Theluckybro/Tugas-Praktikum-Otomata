# Tugas Praktikum 1 Otomata

Repositori ini berisi tugas praktikum mata kuliah **Teori Bahasa dan Otomata** — Semester 4.

## Kelompok 1

| Nama | NRP |
|------|-----|
| Indra Wahyu Tirtayasa | 5025241108 |
| Herdian Tri Wardhana | 5025241229 |
| Raymond Julius Pardosi | 5025241268 |

---

## Tugas

### Lexical Analyzer

Direktori: [`lexical-analyzer/`](./lexical-analyzer)

Aplikasi web berbasis **DFA (Deterministic Finite Automaton)** untuk melakukan tokenisasi (*lexical analysis*) pada kode sumber C, C++, Java, dan Python.

#### Fitur
- Tokenisasi kode sumber C, Java, Python, atau teks generik
- Mesin pemindai berbasis DFA menggunakan sticky RegExp (`/y`)
- Kategori token: Keyword, Operator/Delimiter, Identifier, Number Literal, String Literal, Comment
- Menampilkan posisi baris & kolom per token
- Filter token berdasarkan kategori dan pencarian berdasarkan nilai
- Upload file sumber (deteksi bahasa otomatis dari ekstensi)
- Ekspor daftar token sebagai CSV
- Diagram transisi DFA interaktif (bonus)

#### Bahasa yang Didukung
| Bahasa   | Ekstensi     |
|----------|--------------|
| C / C++  | `.c`, `.h`   |
| Java     | `.java`      |
| Python   | `.py`        |
| Generic  | semua teks   |

#### Tech Stack
- **React 18** + **Vite**
- **Tailwind CSS**
- **React Flow** (diagram DFA)
- **Lucide React** (ikon)

#### Cara Menjalankan
```bash
cd lexical-analyzer
npm install
npm run dev
```

Buka browser di `http://localhost:5173`

---

## Desain Otomata

Tokenizer mengimplementasikan DFA yang dikodekan secara manual. Aturan dievaluasi berdasarkan prioritas pada setiap posisi string sumber:

1. Block comment `/* */`
2. Line comment `//`, `#`
3. String literal `"..."`, `'...'`
4. Float literal (digit + `.` + digit)
5. Integer literal
6. Identifier / Keyword (diselesaikan dengan lookup table per bahasa)
7. Operator multi-karakter (`==`, `!=`, `<=`, `>=`, `->`, dll.)
8. Delimiter satu karakter
9. Whitespace (dilewati)
10. Unknown (error token)
