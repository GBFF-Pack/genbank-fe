import React, { useEffect, useState, useMemo, useCallback } from 'react';
import DataTable from 'datatables.net-react';
import DT from 'datatables.net-dt';
import DTResponsive from 'datatables.net-responsive-dt';
import 'datatables.net-dt/css/dataTables.dataTables.min.css';
import type { Feature } from '../../types';
import FeatureDetails from './FeatureDetails';
import FeatureFilters from './FeatureFilters';

// eslint-disable-next-line react-hooks/rules-of-hooks
DataTable.use(DT);
// eslint-disable-next-line react-hooks/rules-of-hooks
DataTable.use(DTResponsive);

interface Props {
    features: Feature[];
    fileId: string; // Updated to use the FastAPI cache ID
    locusName: string;
}

interface TableRow {
    id: number;
    key: string;
    locStr: string;
    strandSymbol: string;
    preview: string;
    rawFeature: Feature;
    isActive: boolean;
}

export default function FeatureTable({ features, fileId, locusName }: Props) {
    const [filteredFeatures, setFilteredFeatures] = useState<Feature[]>(features);
    const [selectedId, setSelectedId] = useState<number | null>(null);
    const [selectedFeatureIds, setSelectedFeatureIds] = useState<number[]>([]);
    const [downloadFormat, setDownloadFormat] = useState<'zip' | 'targz'>('zip');
    const [downloadLoading, setDownloadLoading] = useState(false);
    const [downloadError, setDownloadError] = useState<string | null>(null);

    // Update filteredFeatures if features prop changes (e.g. new file uploaded)
    useEffect(() => {
        setFilteredFeatures(features);
    }, [features]);

    useEffect(() => {
        // DataTables manipulates DOM outside React; keep checkbox visuals in sync with state.
        document.querySelectorAll<HTMLInputElement>('.dt-select-feature').forEach((checkbox) => {
            const id = parseInt(checkbox.getAttribute('data-id') || '-1', 10);
            checkbox.checked = id >= 0 && selectedFeatureIds.includes(id);
        });
    }, [selectedFeatureIds, filteredFeatures]);

    // Format the data for DataTables
    const tableData: TableRow[] = useMemo(() => {
        return filteredFeatures.map((feat) => {
            let isComplement = false;
            const locStrs = (feat.location || []).map(loc => {
                if (String(loc.strand_type).toLowerCase() === "complementary") isComplement = true;
                return `${loc.start || '?'}..${loc.end || '?'}`;
            });
            let locStr = locStrs.join(', ');
            if (feat.location && feat.location.length > 1) locStr = `join(${locStr})`;

            const strandSymbol = isComplement ? "(-)" : "(+)";
            const translation = (feat.qualifiers || []).find(q => q.key === "translation")?.value;
            const otherQuals = (feat.qualifiers || []).filter(q => q.key !== "translation");

            const originalIndex = features.indexOf(feat);

            return {
                id: originalIndex,
                key: feat.key,
                locStr: locStr,
                strandSymbol: strandSymbol,
                preview: translation ? "Contains Translation" : otherQuals.slice(0, 2).map(q => q.key).join(", ") + "...",
                rawFeature: feat,
                isActive: selectedId === originalIndex
            };
        });
    }, [filteredFeatures, features, selectedId]);

    // DataTables Columns
    const columns = useMemo(() => [
        {
            data: 'id',
            title: 'Select',
            className: 'text-center',
            orderable: false,
            searchable: false,
            render: function (data: number) {
                const checked = selectedFeatureIds.includes(data) ? 'checked' : '';
                return `<input type="checkbox" class="dt-select-feature h-4 w-4 accent-blue-600 cursor-pointer" data-id="${data}" ${checked} />`;
            }
        },
        { data: 'key', title: 'Key', className: 'font-bold' },
        { data: 'locStr', title: 'Location', className: 'font-mono text-pink-600 text-sm' },
        {
            data: 'strandSymbol',
            title: 'Strand',
            className: 'text-center',
            render: function (data: string) {
                const color = data === '(-)' ? 'bg-red-500' : 'bg-green-500';
                return `<span class="${color} text-white px-2 py-1 rounded text-xs font-bold">${data}</span>`;
            }
        },
        { data: 'preview', title: 'Details', className: 'text-gray-500 text-sm truncate max-w-xs' },
        {
            data: 'id',
            title: 'Action',
            className: 'text-center',
            orderable: false,
            render: function (data: number, type: any, row: TableRow) {
                const active = row.isActive;
                // Use style attribute to ensure background and color are applied regardless of DataTable overrides
                const style = active 
                    ? "background-color: #2563eb !important; color: white !important;" 
                    : "";
                const btnClass = active 
                    ? "dt-view-btn bg-blue-600 text-white px-3 py-1 rounded font-medium border border-blue-600 shadow-sm"
                    : "dt-view-btn text-blue-600 hover:bg-blue-50 px-3 py-1 rounded font-medium border border-blue-200";
                
                return `<button class="${btnClass}" style="${style}" data-id="${data}">${active ? 'View Details' : 'View Details'}</button>`;
            }
        }
    ], [selectedFeatureIds]); // removed selectedId from here as it's now tracked via tableData change

    const handleFiltersChange = useCallback((nextFiltered: Feature[]) => {
        setFilteredFeatures(nextFiltered);
    }, []);

    // Catch clicks inside the DataTables DOM
    const handleTableClick = (e: React.MouseEvent) => {
        const target = e.target as HTMLElement;
        const viewButton = target.closest('.dt-view-btn') as HTMLElement | null;
        const selectCheckbox = target.closest('.dt-select-feature') as HTMLInputElement | null;

        if (selectCheckbox) {
            const id = parseInt(selectCheckbox.getAttribute('data-id') || '-1', 10);
            if (id >= 0) {
                const alreadySelected = selectedFeatureIds.includes(id);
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
        setDownloadError(null);

        try {
            const res = await fetch('http://localhost:8000/api/extract-multiple', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    file_id: fileId,
                    feature_indices: selectedFeatureIds,
                    archive_format: downloadFormat,
                    locus_name: locusName,
                })
            });

            if (!res.ok) {
                const errorData = await res.json().catch(() => ({}));
                const detail = typeof errorData.detail === 'string' ? errorData.detail : 'Failed to generate archive.';
                setDownloadError(detail);
                return;
            }

            const blob = await res.blob();
            const disposition = res.headers.get('Content-Disposition') || '';
            const filenameMatch = disposition.match(/filename="?([^"]+)"?/);
            const fallbackName = `${locusName || 'record'}_features.${downloadFormat === 'zip' ? 'zip' : 'tar.gz'}`;
            const fileName = filenameMatch?.[1] || fallbackName;

            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = fileName;
            a.click();
            window.URL.revokeObjectURL(url);
        } catch (err: unknown) {
            console.error(err);
            setDownloadError(err instanceof Error ? err.message : 'An unexpected error occurred while downloading.');
        } finally {
            setDownloadLoading(false);
        }
    };

    const handleClearSelection = () => {
        setSelectedFeatureIds([]);
        setDownloadError(null);

        // Reset rendered DataTables checkboxes immediately.
        document.querySelectorAll<HTMLInputElement>('.dt-select-feature').forEach((checkbox) => {
            checkbox.checked = false;
        });
    };

    const selectedFeatureData = selectedId !== null ? tableData.find(row => row.id === selectedId) : null;

    if (!features || features.length === 0) {
        return <div className="p-4 bg-yellow-50 text-yellow-700 rounded border border-yellow-200">No features found.</div>;
    }

    return (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <div className="bg-gray-800 text-white p-4 text-lg font-bold flex justify-between items-center">
                <span>📊 Features Table</span>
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
                    options={{
                        pageLength: 10,
                        responsive: true,
                        deferRender: true,
                        language: { search: "Quick Search Table:" }
                    }}
                />
            </div>

            {selectedFeatureData && (
                <FeatureDetails
                    feature={selectedFeatureData.rawFeature}
                    featureIndex={selectedFeatureData.id}
                    locStr={selectedFeatureData.locStr}
                    strandSymbol={selectedFeatureData.strandSymbol}
                    fileId={fileId}
                    locusName={locusName}
                    onClose={() => setSelectedId(null)}
                />
            )}

            <div className="border-t border-gray-200 px-4 py-4 bg-gray-50">
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                    <div className="text-sm text-gray-700 font-medium">
                        Selected: {selectedFeatureIds.length}
                    </div>
                    <select
                        value={downloadFormat}
                        onChange={(e) => setDownloadFormat(e.target.value as 'zip' | 'targz')}
                        className="border rounded px-3 py-2 text-sm bg-white"
                    >
                        <option value="zip">ZIP</option>
                        <option value="targz">Tar.gz</option>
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
                {downloadError && (
                    <div className="mt-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded p-2">
                        {downloadError}
                    </div>
                )}
            </div>
        </div>
    );
}