
import React, { useState } from 'react';
import { Solution, Equation } from '../types';
import { CheckCircle, XCircle, Infinity as InfinityIcon } from 'lucide-react';
import Graph from './Graph';

interface SolutionDisplayProps {
    solution: Solution;
    eq1: Equation;
    eq2: Equation;
}

const SolutionDisplay: React.FC<SolutionDisplayProps> = ({ solution, eq1, eq2 }) => {
    const [activeTab, setActiveTab] = useState('reduction');

    const getResultIcon = () => {
        switch (solution.type) {
            case 'UNIQUE': return <CheckCircle className="text-green-500" />;
            case 'INFINITE': return <InfinityIcon className="text-blue-500" />;
            case 'NONE': return <XCircle className="text-red-500" />;
        }
    };

    const tabs = [
        { id: 'reduction', label: 'Reducción' },
        { id: 'equalization', label: 'Igualación' },
        { id: 'substitution', label: 'Sustitución' },
    ];

    const renderSteps = (steps: string[]) => {
        return (
             <div className="prose prose-sm max-w-none bg-gray-50 p-4 rounded-lg border border-gray-200 whitespace-pre-wrap font-mono text-gray-700">
                {steps.join('\n\n')}
            </div>
        );
    };

    return (
        <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-200">
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">Solución del Sistema</h2>
            
            <div className="bg-gray-100 border border-gray-200 rounded-lg p-4 mb-6 space-y-2">
                <div className="flex items-center space-x-3">
                    {getResultIcon()}
                    <span className="font-semibold text-gray-800">{solution.classification}</span>
                </div>
                 <p className="text-sm text-gray-600 pl-8">{solution.lineType}</p>
                {solution.type === 'UNIQUE' && (
                    <div className="pl-8 pt-1">
                        <p className="font-mono text-lg text-gray-900">
                           x = {solution.x?.toFixed(3)},  y = {solution.y?.toFixed(3)}
                        </p>
                    </div>
                )}
            </div>

            <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-700 mb-3">Representación Gráfica</h3>
                <div className="w-full h-80 md:h-96 border rounded-lg p-2 bg-gray-50">
                    <Graph eq1={eq1} eq2={eq2} solution={solution} />
                </div>
            </div>

            <h3 className="text-lg font-semibold text-gray-700 mb-3">Paso a Paso por Método</h3>
            <div className="border-b border-gray-200">
                <nav className="-mb-px flex space-x-6" aria-label="Tabs">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`${
                                activeTab === tab.id
                                    ? 'border-gray-800 text-gray-900'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            } whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm transition-colors`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </nav>
            </div>

            <div className="mt-6">
                {activeTab === 'reduction' && renderSteps(solution.steps.reduction)}
                {activeTab === 'equalization' && renderSteps(solution.steps.equalization)}
                {activeTab === 'substitution' && renderSteps(solution.steps.substitution)}
            </div>
        </div>
    );
};

export default SolutionDisplay;
