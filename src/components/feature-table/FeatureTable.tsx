import React, { useEffect, useState, useMemo, useCallback, useRef } from 'react';
import { API_BASE } from '../../utils/api';
import DataTable from 'datatables.net-react';
import DT from 'datatables.net-dt';
import DTResponsive from 'datatables.net-responsive-dt';
import 'datatables.net-dt/css/dataTables.dataTables.min.css';
import type { Feature } from '../../types';
import FeatureDetails from './FeatureDetails';
import FeatureFilters from './FeatureFilters';
import { getStrandKind, STRAND_SYMBOL, STRAND_COLOR_CLASS, type StrandKind } from '../../utils/strand';
import { useNotify } from '../ui/notifications';

// eslint-disable-next-line react-hooks/rules-of-hooks
DataTable.use(DT);
// eslint-disable-next-line react-hooks/rules-of-hooks
DataTable.use(DTResponsive);

interface Props {
    features: Feature[];
    fileId: string; // id of the parsed record in the backend cache
    locusName: string;
}

// Cell values that come from the uploaded file are inserted as plain text,
// never as HTML, so a crafted GenBank file cannot inject markup or scripts.
const asText = DT.render.text();

// The location as written in the file. Backends from before location_string
// existed only send the parts, so fall back to joining them.
function locationLabel(feat: Feature): string {
    if (feat.location_string) return feat.location_string;
    const parts = (feat.location || []).map(loc => `${loc.start || '?'}..${loc.end || '?'}`);
    return parts.length > 1 ? `join(${parts.join(',')})` : parts.join('');
}



interface TableRow {
    id: number;
    key: string;
    locStr: string;
    strandSymbol: string;
    strandKind: StrandKind;
    preview: string;
    rawFeature: Feature;
    isActive: boolean;
}

export default function FeatureTable({ features, fileId, locusName }: Props) {
    const notify = useNotify();
    const [filteredFeatures, setFilteredFeatures] = useState<Feature[]>(features);
    const [selectedId, setSelectedId] = useState<number | null>(null);
    const [selectedFeatureIds, setSelectedFeatureIds] = useState<number[]>([]);
    const [downloadFormat, setDownloadFormat] = useState<'zip' | 'targz' | 'fasta'>('fasta');
    // "protein" downloads the /translation of the selected CDS features instead of nucleotides.
    const [sequenceType, setSequenceType] = useState<'nucleotide' | 'protein'>('nucleotide');
    const [downloadLoading, setDownloadLoading] = useState(false);

    // Position of each feature in the record (what the backend's
    // feature_index refers to), and the selection as a Set for fast lookups.
    const indexOfFeature = useMemo(() => new Map(features.map((f, i) => [f, i])), [features]);
    const selectedSet = useMemo(() => new Set(selectedFeatureIds), [selectedFeatureIds]);

    // No reset-on-new-file effect needed: the parent gives this component a
    // `key` per loaded file, so a new upload remounts it with fresh state
    // (filters, open details card and selection all start over).

    // DataTables renders rows outside React and only when a page is drawn,
    // so the current selection is kept in a ref and the checkboxes are
    // synced after every selection change and every draw (paging, sorting).
    const selectedRef = useRef(selectedSet);
    const syncCheckboxes = useCallback(() => {
        document.querySelectorAll<HTMLInputElement>('.dt-select-feature').forEach((checkbox) => {
            const id = parseInt(checkbox.getAttribute('data-id') || '-1', 10);
            checkbox.checked = id >= 0 && selectedRef.current.has(id);
        });
    }, []);

    useEffect(() => {
        selectedRef.current = selectedSet;
        syncCheckboxes();
    }, [selectedSet, filteredFeatures, syncCheckboxes]);

    const tableOptions = useMemo(() => ({
        pageLength: 10,
        responsive: true,
        deferRender: true,
        searching: false,
        drawCallback: syncCheckboxes,
    }), [syncCheckboxes]);

    // Format the data for DataTables
    const tableData: TableRow[] = useMemo(() => {
        return filteredFeatures.map((feat) => {
            const strandKind = getStrandKind(feat);
            const strandSymbol = `(${STRAND_SYMBOL[strandKind]})`;
            const translation = (feat.qualifiers || []).find(q => q.key === "translation")?.value;
            const otherQuals = (feat.qualifiers || []).filter(q => q.key !== "translation");

            const originalIndex = indexOfFeature.get(feat) ?? -1;

            return {
                id: originalIndex,
                key: feat.key,
                locStr: locationLabel(feat),
                strandSymbol: strandSymbol,
                strandKind: strandKind,
                preview: translation ? "Contains Translation" : otherQuals.slice(0, 2).map(q => q.key).join(", ") + "...",
                rawFeature: feat,
                isActive: selectedId === originalIndex
            };
        });
    }, [filteredFeatures, indexOfFeature, selectedId]);

    // DataTables Columns
    const columns = useMemo(() => [
        {
            data: 'id',
            title: 'Select',
            className: 'text-center',
            orderable: false,
            searchable: false,
            render: function (data: number) {
                const checked = selectedRef.current.has(data) ? 'checked' : '';
                return `<input type="checkbox" class="dt-select-feature h-4 w-4 accent-blue-600 cursor-pointer" data-id="${data}" ${checked} />`;
            }
        },
        { data: 'key', title: 'Key', className: 'font-bold', render: asText },
        { data: 'locStr', title: 'Location', className: 'font-mono text-pink-600 text-sm break-all', render: asText },
        {
            data: 'strandSymbol',
            title: 'Strand',
            className: 'text-center',
            render: function (data: string, _type: unknown, row: TableRow) {
                const color = STRAND_COLOR_CLASS[row.strandKind];
                return `<span class="${color} text-white px-2 py-1 rounded text-xs font-bold inline-flex items-center gap-1.5">${data}</span>`;
            }
        },
        { data: 'preview', title: 'Details', className: 'text-gray-500 text-sm truncate max-w-xs', render: asText },
        {
            data: 'id',
            title: 'Action',
            className: 'text-center',
            orderable: false,
            render: function (data: number, _type: unknown, row: TableRow) {
                const active = row.isActive;
                // Use style attribute to ensure background and color are applied regardless of DataTable overrides
                const style = active
                    ? "background-color: #2563eb !important; color: white !important;"
                    : "";
                const btnClass = active
                    ? "dt-view-btn bg-blue-600 text-white px-3 py-1 rounded font-medium border border-blue-600 shadow-sm"
                    : "dt-view-btn text-blue-600 hover:bg-blue-50 px-3 py-1 rounded font-medium border border-blue-200";

                return `<button class="${btnClass}" style="${style}" data-id="${data}">View Details</button>`;
            }
        }
    ], []); // selectedId is tracked through tableData (row.isActive)

    const handleFiltersChange = useCallback((nextFiltered: Feature[]) => {
        setFilteredFeatures(nextFiltered);
        setSelectedId(null);
    }, []);

    // Catch clicks inside the DataTables DOM
    const handleTableClick = (e: React.MouseEvent) => {
        const target = e.target as HTMLElement;
        const viewButton = target.closest('.dt-view-btn') as HTMLElement | null;
        const selectCheckbox = target.closest('.dt-select-feature') as HTMLInputElement | null;

        if (selectCheckbox) {
            const id = parseInt(selectCheckbox.getAttribute('data-id') || '-1', 10);
            if (id >= 0) {
                const alreadySelected = selectedSet.has(id);
                setSelectedFeatureIds(
                    alreadySelected
                        ? selectedFeatureIds.filter(item => item !== id)
                        : [...selectedFeatureIds, id]
                );
            }
            return;
        }

        if (viewButton) {
            const id = parseInt(viewButton.getAttribute('data-id') || '-1', 10);
            setSelectedId(selectedId === id ? null : id);
        }
    };

    const handleDownloadSelected = async () => {
        if (selectedFeatureIds.length === 0 || downloadLoading) return;

        setDownloadLoading(true);

        try {
            const res = await fetch(`${API_BASE}/api/extract-multiple`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    file_id: fileId,
                    feature_indices: selectedFeatureIds,
                    archive_format: downloadFormat,
                    locus_name: locusName,
                    sequence_type: sequenceType,
                })
            });

            if (!res.ok) {
                const errorData = await res.json().catch(() => ({}));
                notify(typeof errorData.detail === 'string' ? errorData.detail : 'Failed to generate archive.');
                return;
            }

            const blob = await res.blob();
            const disposition = res.headers.get('Content-Disposition') || '';
            const filenameMatch = disposition.match(/filename="?([^"]+)"?/);
            const extensionByFormat = { zip: 'zip', targz: 'tar.gz', fasta: 'fasta' } as const;
            const kind = sequenceType === 'protein' ? 'proteins' : 'features';
            const fallbackName = `${locusName || 'record'}_${kind}.${extensionByFormat[downloadFormat]}`;
            const fileName = filenameMatch?.[1] || fallbackName;

            // Features whose sequence could not be produced (e.g. no
            // /translation for a protein download) are left out by the backend.
            const skipped = (res.headers.get('X-Skipped-Features') || '').split(',').filter(Boolean);
            if (skipped.length > 0) {
                notify(
                    sequenceType === 'protein'
                        ? `${skipped.length} selected feature(s) without a protein translation were skipped.`
                        : `${skipped.length} selected feature(s) without an extractable sequence were skipped.`,
                    'warning',
                );
            }

            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = fileName;
            a.click();
            window.URL.revokeObjectURL(url);
        } catch (err: unknown) {
            console.error(err);
            notify(err instanceof Error ? err.message : 'An unexpected error occurred while downloading.');
        } finally {
            setDownloadLoading(false);
        }
    };

    const handleClearSelection = () => {
        setSelectedFeatureIds([]);

        // Reset rendered DataTables checkboxes immediately.
        document.querySelectorAll<HTMLInputElement>('.dt-select-feature').forEach((checkbox) => {
            checkbox.checked = false;
        });
    };

    // Selects every row currently shown by the table -- i.e. respects
    // whatever FeatureFilters has applied, not the full unfiltered feature
    // list. Acts as a toggle: if everything filtered is already selected,
    // it clears the selection instead.
    const filteredIds = tableData.map(row => row.id);
    const allFilteredSelected = filteredIds.length > 0 && filteredIds.every(id => selectedSet.has(id));

    const handleToggleSelectAll = () => {
        setSelectedFeatureIds(allFilteredSelected ? [] : filteredIds);
    };

    const selectedFeatureData = selectedId !== null ? tableData.find(row => row.id === selectedId) : null;

    if (!features || features.length === 0) {
        return <div className="p-4 bg-yellow-50 text-yellow-700 rounded border border-yellow-200">No features found.</div>;
    }

    return (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <div className="bg-gray-800 text-white p-4 text-lg font-bold flex justify-between items-center">
                <span>Features Table</span>
                <span className="text-sm font-normal bg-gray-700 px-3 py-1 rounded-full">
                    {filteredFeatures.length} / {features.length} shown
                </span>
            </div>

            <div className="p-4 bg-gray-50 border-b border-gray-200">
                <FeatureFilters features={features} onFiltersChange={handleFiltersChange} />
            </div>

            <div className="p-4" onClick={handleTableClick}>
                <DataTable
                    data={tableData}
                    columns={columns}
                    className="display w-full text-left"
                    options={tableOptions}
                />
            </div>

            {selectedFeatureData && (
                <FeatureDetails
                    key={selectedFeatureData.id}
                    feature={selectedFeatureData.rawFeature}
                    featureIndex={selectedFeatureData.id}
                    locStr={selectedFeatureData.locStr}
                    fileId={fileId}
                    onClose={() => setSelectedId(null)}
                />
            )}

            <div className="border-t border-gray-200 px-4 py-4 bg-gray-50">
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                    <button
                        onClick={handleToggleSelectAll}
                        disabled={filteredIds.length === 0}
                        title={filteredFeatures.length !== features.length ? 'Applies to the currently filtered rows' : undefined}
                        className="bg-white hover:bg-gray-100 disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed text-gray-700 border border-gray-300 px-4 py-2 rounded font-medium transition-colors"
                    >
                        {allFilteredSelected ? 'Deselect All' : `Select All`}
                    </button>
                    <div className="text-sm text-gray-700 font-medium">
                        Selected: {selectedFeatureIds.length}
                    </div>
                    <select
                        value={downloadFormat}
                        onChange={(e) => setDownloadFormat(e.target.value as 'zip' | 'targz' | 'fasta')}
                        className="border rounded px-3 py-2 text-sm bg-white"
                    >
                        <option value="fasta">FASTA</option>
                        <option value="zip">ZIP</option>
                        <option value="targz">Tar.gz</option>
                    </select>
                    <select
                        value={sequenceType}
                        onChange={(e) => setSequenceType(e.target.value as 'nucleotide' | 'protein')}
                        title="Which sequence to download for each selected feature"
                        className="border rounded px-3 py-2 text-sm bg-white"
                    >
                        <option value="nucleotide">Nucleotide</option>
                        <option value="protein">Protein (CDS translation)</option>
                    </select>
                    <button
                        onClick={handleDownloadSelected}
                        disabled={selectedFeatureIds.length === 0 || downloadLoading}
                        className="bg-blue-600! hover:bg-blue-700! disabled:bg-blue-300! disabled:cursor-not-allowed text-white px-4 py-2 rounded font-medium transition-colors"
                    >
                        {downloadLoading ? 'Preparing archive...' : 'Download Selected'}
                    </button>
                    <button
                        onClick={handleClearSelection}
                        disabled={selectedFeatureIds.length === 0 || downloadLoading}
                        className="bg-white hover:bg-gray-100 disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed text-gray-700 border border-gray-300 px-4 py-2 rounded font-medium transition-colors"
                    >
                        Clear Selection
                    </button>
                </div>
            </div>
        </div>
    );
}