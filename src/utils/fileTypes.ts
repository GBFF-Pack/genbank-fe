// File extensions the backend accepts on /api/parse (keep in sync with
// ACCEPTED_SUFFIXES in genbank-be/app/main.py). ".gp" is GenPept (protein).
export const ACCEPTED_EXTENSIONS = [
    '.gb', '.gbk', '.gbff', '.genbank', '.gbwithparts', '.gp', '.seq', '.txt',
];

// Value for <input type="file" accept="...">.
export const ACCEPT_ATTRIBUTE = ACCEPTED_EXTENSIONS.join(',');
