import type { Feature } from '../../types';
import Extractor from './Extractor';
import { getQualifierLink } from '../../utils/ncbiLinks';

interface Props {
    feature: Feature;
    featureIndex: number;
    locStr: string;
    fileId: string;
    onClose: () => void;
}

export default function FeatureDetails({ feature, featureIndex, locStr, fileId, onClose }: Props) {
    // Safely fallback to empty arrays in case qualifiers are missing
    const translation = (feature.qualifiers || []).find(q => q.key === "translation")?.value;
    const otherQuals = (feature.qualifiers || []).filter(q => q.key !== "translation");

    return (
        <div className="bg-gray-50 border-t-2 border-blue-500 p-6 m-4 rounded-lg shadow-inner">
            <div className="flex justify-between items-center mb-6 border-b pb-2">
                <h3 className="text-xl font-bold flex items-center gap-2">
                    <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm">{feature.key}</span>
                    Details
                    <code className="ml-2 break-all text-sm font-normal text-pink-600">{locStr}</code>
                </h3>
                <button onClick={onClose} className="text-gray-500 hover:text-red-600 font-bold px-3 py-1 bg-gray-200 hover:bg-red-100 rounded transition-colors">
                    Close ✕
                </button>
            </div>

            {translation && (
                <div className="mb-6">
                    <h4 className="font-bold mb-2 text-gray-700">Amino Acid Translation:</h4>
                    <div className="bg-gray-800 text-green-400 p-4 rounded font-mono text-sm break-all shadow-sm">
                        {translation}
                    </div>
                </div>
            )}

            <h4 className="font-bold mb-2 text-gray-700">All Qualifiers:</h4>
            <div className="overflow-hidden border rounded mb-6 shadow-sm">
                <table className="w-full text-sm bg-white">
                    <tbody>
                    {otherQuals.map((q, qIdx) => {
                        const link = getQualifierLink(q.key, q.value);
                        return (
                            <tr key={qIdx} className="border-b last:border-0 hover:bg-gray-50">
                                <td className="p-3 font-semibold bg-gray-50 w-1/4 border-r text-gray-700">{q.key}</td>
                                <td className="p-3 break-all font-mono text-gray-600">
                                    {link ? (
                                        <a
                                            href={link}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-blue-600 hover:underline"
                                        >
                                            {q.value}
                                        </a>
                                    ) : (
                                        q.value
                                    )}
                                </td>
                            </tr>
                        );
                    })}
                    {otherQuals.length === 0 && (
                        <tr><td className="p-3 text-gray-500 italic">No additional qualifiers.</td></tr>
                    )}
                    </tbody>
                </table>
            </div>

            {fileId && (
                <div className="border-t border-gray-300 pt-6 mt-4">
                    <Extractor
                        hasTranslation={Boolean(translation)}
                        featureIndex={featureIndex}
                        fileId={fileId}
                    />
                </div>
            )}
        </div>
    );
}