export interface Location {
    start: number | string;
    end: number | string;
    strand_type?: string;
}

export interface Qualifier {
    key: string;
    value: string;
}

export interface Feature {
    key: string;
    location: Location[];
    qualifiers: Qualifier[];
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
    organism?: string;
    organism_taxonomy?: string[];
}

export interface Header {
    locus?: Locus;
    accession?: string[];
    source?: Source;
    description?: string;
}

export interface GenbankRecord {
    header: Header;
    features: Feature[];
    origin_seq: string;
}