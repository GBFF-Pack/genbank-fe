# genbank-fe

[![DOI](https://zenodo.org/badge/github/1141428362.svg)](https://doi.org/10.5281/zenodo.25538996)

React + TypeScript frontend of GBFF Toolbox (Vite, Tailwind CSS, DataTables).

## Run

```bash
npm install
npm run dev                                         # http://localhost:5173
VITE_API_BASE_URL=http://my-server:8000 npm run build   # production build in dist/
```

The backend URL defaults to `http://localhost:8000` (see `src/utils/api.ts`).

## What it does

- Start page: upload a GenBank file (`.gb .gbk .gbff .genbank .gbwithparts .gp .seq .txt`)
  or paste a record as text. One record at a time.
- A loading popup shows upload progress, then a spinner while the server parses.
- Errors appear as popups in the top-right corner and stay until closed;
  parse errors show the line of the file with a marker under the problem.
- Record header, then a feature table with filters (keys, qualifiers, strands), GenBank-syntax locations
  (`complement(join(...))`, partial ends `<` `>`), per-feature details and
  FASTA downloads (single feature, or any number of selected features as
  ZIP / tar.gz / one FASTA file).

## License
[MIT License](LICENSE.md).
