import {type Header } from '../types';
import RecordDetails from './record-details/RecordDetails';

interface Props {
    header: Header;
}

export default function RecordMetrics({ header }: Props) {
    const locus = header.locus || {};
    const source = header.source || {};

    return (
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h2 className="text-xl font-bold mb-4 border-b pb-2">📌 Record Information</h2>

            {header.description && (
                <div className="mb-6 p-4 bg-blue-50 border-l-4 border-blue-500 rounded-r shadow-sm">
                    <div className="text-xs font-bold text-blue-600 uppercase tracking-wider mb-1">Definition</div>
                    <div className="text-gray-800 text-lg font-medium leading-relaxed">
                        {header.description}
                    </div>
                </div>
            )}

            <div className="grid grid-cols-4 gap-4 mb-6">
                <div className="p-4 bg-gray-50 rounded border">
                    <div className="text-sm text-gray-500">Locus</div>
                    <div className="text-2xl font-bold">{locus.name || "N/A"}</div>
                </div>
                <div className="p-4 bg-gray-50 rounded border">
                    <div className="text-sm text-gray-500">Length</div>
                    <div className="text-2xl font-bold">{locus.length} {locus.unit}</div>
                </div>
                <div className="p-4 bg-gray-50 rounded border">
                    <div className="text-sm text-gray-500">Division</div>
                    <div className="text-2xl font-bold">{locus.division || "N/A"}</div>
                </div>
                <div className="p-4 bg-gray-50 rounded border">
                    <div className="text-sm text-gray-500">Date</div>
                    <div className="text-2xl font-bold">{locus.date || "N/A"}</div>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                    <p><strong>Molecule:</strong> {locus.molecule_type}</p>
                    <p><strong>Topology:</strong> {locus.topology}</p>
                    <p><strong>Accession:</strong> {header.accession?.join(", ")}</p>
                </div>
                <div>
                    <p><strong>Organism:</strong> {source.organism}</p>
                    <p><strong>Taxonomy:</strong> {source.organism_taxonomy?.join("; ")}</p>
                </div>
            </div>

            <RecordDetails header={header} />
        </div>
    );
}