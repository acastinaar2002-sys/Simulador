
import React from 'react';
import { HistoryEntry } from '../types';
import { FileDown, History, Loader2, Trash2, X } from 'lucide-react';

interface HistoryPanelProps {
    history: HistoryEntry[];
    onSelect: (entry: HistoryEntry) => void;
    onExport: (entry: HistoryEntry) => void;
    isExporting: boolean;
    onClear: () => void;
    isMobile?: boolean;
    onClose?: () => void;
}

const HistoryPanel: React.FC<HistoryPanelProps> = ({ history, onSelect, onExport, isExporting, onClear, isMobile = false, onClose }) => {

    const formatEquation = (eq: any) => `${eq.a}x + ${eq.b}y = ${eq.c}`;

    return (
        <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-200 h-full flex flex-col">
            <div className="flex items-center justify-between pb-4 border-b border-gray-200">
                 <div className="flex items-center space-x-2">
                    <History className="h-6 w-6 text-gray-600"/>
                    <h3 className="text-xl font-semibold text-gray-800">Historial</h3>
                </div>
                {isMobile && (
                    <button onClick={onClose} className="p-1 rounded-full hover:bg-gray-200">
                        <X className="h-5 w-5 text-gray-600"/>
                    </button>
                )}
                 <button onClick={onClear} disabled={history.length === 0} className="p-2 rounded-md hover:bg-red-100 disabled:opacity-50 disabled:hover:bg-transparent">
                    <Trash2 className="h-5 w-5 text-red-500"/>
                </button>
            </div>

            <div className="flex-grow overflow-y-auto mt-4 pr-2 -mr-4">
                {history.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-center text-gray-500">
                        <p>No hay sistemas resueltos todavía.</p>
                        <p className="text-sm">Resuelve una ecuación para verla aquí.</p>
                    </div>
                ) : (
                    <ul className="space-y-3">
                        {history.map((entry) => (
                            <li key={entry.id} className="bg-gray-50 border border-gray-200 rounded-lg p-3 transition-shadow hover:shadow-md">
                                <div className="cursor-pointer" onClick={() => onSelect(entry)}>
                                    <p className="text-sm font-mono text-gray-700 truncate">{formatEquation(entry.eq1)}</p>
                                    <p className="text-sm font-mono text-gray-700 truncate">{formatEquation(entry.eq2)}</p>
                                    <p className="text-xs text-gray-500 mt-1">{entry.solution.classification}</p>
                                </div>
                                <div className="mt-2 text-right">
                                    <button
                                        onClick={() => onExport(entry)}
                                        disabled={isExporting}
                                        className="inline-flex items-center px-3 py-1 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 disabled:opacity-50"
                                    >
                                        {isExporting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <FileDown className="h-4 w-4 mr-2"/>}
                                        Exportar PDF
                                    </button>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
};

export default HistoryPanel;
   