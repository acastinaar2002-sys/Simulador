
import React, { useState, useCallback } from 'react';
import { Equation, HistoryEntry, Solution } from './types';
import { solveSystem } from './services/solver';
import EquationInput from './components/EquationInput';
import SolutionDisplay from './components/SolutionDisplay';
import HistoryPanel from './components/HistoryPanel';
import { generatePdf } from './utils/pdfGenerator';
import { Bot, FileDown, History, X } from 'lucide-react';

const App: React.FC = () => {
    const [eq1, setEq1] = useState<Equation>({ a: 2, b: 1, c: 5 });
    const [eq2, setEq2] = useState<Equation>({ a: 1, b: -1, c: 1 });
    const [solution, setSolution] = useState<Solution | null>(null);
    const [history, setHistory] = useState<HistoryEntry[]>([]);
    const [error, setError] = useState<string>('');
    const [isExporting, setIsExporting] = useState(false);
    const [showHistory, setShowHistory] = useState(false);

    const handleSolve = useCallback(() => {
        setError('');
        if (isNaN(eq1.a) || isNaN(eq1.b) || isNaN(eq1.c) || isNaN(eq2.a) || isNaN(eq2.b) || isNaN(eq2.c)) {
            setError('Por favor, introduce números válidos para todos los coeficientes.');
            return;
        }

        const result = solveSystem(eq1, eq2);
        setSolution(result);

        const newEntry: HistoryEntry = {
            id: Date.now(),
            eq1,
            eq2,
            solution: result,
        };
        setHistory(prev => [newEntry, ...prev]);
    }, [eq1, eq2]);

    const handleHistorySelect = (entry: HistoryEntry) => {
        setEq1(entry.eq1);
        setEq2(entry.eq2);
        setSolution(entry.solution);
        if (window.innerWidth < 1024) {
             setShowHistory(false);
        }
    };

    const handleExport = useCallback(async (entry: HistoryEntry) => {
        setIsExporting(true);
        try {
            await generatePdf(entry);
        } catch (err) {
            console.error("Falló la generación del PDF", err);
            setError("Falló la generación del PDF. Por favor, inténtalo de nuevo.");
        } finally {
            setIsExporting(false);
        }
    }, []);

    return (
        <div className="min-h-screen bg-gray-50 font-sans">
            <header className="bg-white/80 backdrop-blur-md sticky top-0 z-20 border-b border-gray-200">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        <div className="flex items-center space-x-3">
                            <Bot className="h-8 w-8 text-gray-800"/>
                            <h1 className="text-xl font-bold text-gray-900 tracking-tight">
                                Simulador de Ecuaciones Lineales
                            </h1>
                        </div>
                        <button 
                            onClick={() => setShowHistory(!showHistory)} 
                            className="lg:hidden p-2 rounded-md hover:bg-gray-200 transition-colors"
                            aria-label="Toggle history panel"
                        >
                           {showHistory ? <X className="h-6 w-6 text-gray-700"/> : <History className="h-6 w-6 text-gray-700"/>}
                        </button>
                    </div>
                </div>
            </header>

            <main className="container mx-auto p-4 sm:p-6 lg:p-8">
                <div className="flex flex-col lg:flex-row lg:space-x-8">
                    {/* Main Content */}
                    <div className="flex-grow w-full lg:w-2/3">
                        <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-200">
                            <h2 className="text-2xl font-semibold text-gray-800 mb-6">Introducir Ecuaciones</h2>
                            <div className="space-y-6">
                                <EquationInput equation={eq1} setEquation={setEq1} label="Ecuación 1" />
                                <EquationInput equation={eq2} setEquation={setEq2} label="Ecuación 2" />
                            </div>
                            
                            {error && <p className="text-red-500 mt-4 text-center">{error}</p>}

                            <div className="mt-8 text-center">
                                <button
                                    onClick={handleSolve}
                                    className="px-8 py-3 bg-gray-900 text-white font-semibold rounded-lg shadow-md hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-opacity-75 transition-all duration-300 transform hover:scale-105"
                                >
                                    Resolver Sistema
                                </button>
                            </div>
                        </div>

                        {solution && (
                            <div className="mt-8">
                                <SolutionDisplay solution={solution} eq1={eq1} eq2={eq2} />
                            </div>
                        )}
                    </div>

                    {/* History Panel - Desktop */}
                    <aside className="hidden lg:block w-full lg:w-1/3 flex-shrink-0">
                         <HistoryPanel 
                            history={history} 
                            onSelect={handleHistorySelect}
                            onExport={handleExport}
                            isExporting={isExporting}
                            onClear={() => setHistory([])}
                        />
                    </aside>
                    
                    {/* History Panel - Mobile Drawer */}
                    <div 
                        className={`fixed top-0 right-0 h-full w-full bg-black bg-opacity-50 z-30 transition-opacity duration-300 lg:hidden ${showHistory ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
                        onClick={() => setShowHistory(false)}
                    >
                        <div 
                            className={`absolute top-0 right-0 h-full w-4/5 max-w-sm bg-gray-50 shadow-2xl transform transition-transform duration-300 ease-in-out ${showHistory ? 'translate-x-0' : 'translate-x-full'}`}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <HistoryPanel 
                                history={history} 
                                onSelect={handleHistorySelect}
                                onExport={handleExport}
                                isExporting={isExporting}
                                onClear={() => setHistory([])}
                                isMobile={true}
                                onClose={() => setShowHistory(false)}
                            />
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default App;
