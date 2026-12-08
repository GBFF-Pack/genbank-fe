export interface Location {
    start: number | string;
    end: number | string;
    strand_type?: string;
    // Accession.version of another record, for location parts that point
    // outside this record (e.g. "AL121804.2:41..610" inside a join).
    remote?: string;
}

export interface Qualifier {
    key: string;
    value: string;
}

export interface Feature {
    key: string;
    location: Location[];
    // The location in GenBank syntax as the backend writes it, e.g.
    // "complement(join(<1..10,20..>30))". Older backends do not send it.
    location_string?: string;
    qualifiers: Qualifier[];
    strand_type?: string;
}

export interface Locus {
    name?: string;
    length?: number;
    unit?: string;
    division?: string;
    date?: string;
    molecule_type?: string;
    topology?: string;
}

export interface Source {
    name?: string;
    organism?: string;
    organism_taxonomy?: string[];
}

export interface Reference {
    number: number;
    range: string;
    authors: string;
    title: string;
    journal: string;
    pubmed?: string | null;
    remark?: string | null;
}

export interface Header {
    locus?: Locus;
    accession?: string[];
    version?: string;
    dblink?: string[] | null;
    datasource?: string | null;
    keywords?: string[];
    source?: Source;
    description?: string;
    references?: Reference[];
    comment?: string | null;
}

export interface GenbankRecord {
    header: Header;
    features: Feature[];
    // Matches the "origin" key the backend actually sends (was "origin_seq",
    // which no field in the API response ever populated).
    origin?: string;
}