// Builds an external NCBI link for specific qualifier key/value combinations
// shown in the feature details panel. Returns null when the qualifier
// doesn't match a known pattern -- the caller then renders the value as
// plain text, same as before this existed.

const DB_XREF_LINKS: Record<string, (id: string) => string> = {
    taxon: (id) => `https://www.ncbi.nlm.nih.gov/datasets/taxonomy/${id}/`,
    GeneID: (id) => `https://www.ncbi.nlm.nih.gov/gene/?term=${id}`,
};

export function getQualifierLink(key: string, value: string): string | null {
    if (key === 'db_xref') {
        const sep = value.indexOf(':');
        if (sep === -1) return null;
        const db = value.slice(0, sep);
        const id = value.slice(sep + 1);
        const build = DB_XREF_LINKS[db];
        return build ? build(id) : null;
    }

    if (key === 'protein_id') {
        return `https://www.ncbi.nlm.nih.gov/protein/${value}`;
    }

    if (key === 'transcript_id') {
        return `https://www.ncbi.nlm.nih.gov/nuccore/${value}`;
    }

    return null;
}
