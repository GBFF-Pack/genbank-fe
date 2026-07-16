import React from 'react';
import { Upload } from 'lucide-react';

interface Props {
    onUpload: (file: File) => void;
    isLoading: boolean;
}

export default function TopBar({ onUpload, isLoading }: Props) {
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            onUpload(file);
        }
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 flex items-center justify-between">
            <h1 className="text-3xl font-bold flex items-center gap-2">GenBank Parsing Tool</h1>
            <div className="flex gap-4 items-center">
                {isLoading && <span className="text-blue-600 font-medium">Processing...</span>}
                <label className={`px-4 py-2 rounded cursor-pointer flex items-center gap-2 font-medium text-white transition-colors ${isLoading ? 'bg-blue-400' : 'bg-blue-600 hover:bg-blue-700'}`}>
                    <Upload size={18} />
                    Upload GBFF File
                    <input
                        type="file"
                        accept=".gbff,.gb,.txt"
                        className="hidden"
                        onChange={handleFileChange}
                        disabled={isLoading}
                    />
                </label>
                <button disabled className="bg-gray-200 text-gray-500 px-4 py-2 rounded cursor-not-allowed">
                    Parse from NCBI (Soon)
                </button>
            </div>
        </div>
    );
}