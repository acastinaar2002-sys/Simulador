
import React from 'react';
import { Equation } from '../types';

interface EquationInputProps {
    equation: Equation;
    setEquation: (eq: Equation) => void;
    label: string;
}

const EquationInput: React.FC<EquationInputProps> = ({ equation, setEquation, label }) => {
    const handleInputChange = (field: keyof Equation) => (e: React.ChangeEvent<HTMLInputElement>) => {
        setEquation({ ...equation, [field]: parseFloat(e.target.value) });
    };

    const inputClasses = "w-20 text-center bg-gray-100 border-gray-300 rounded-md shadow-sm focus:ring-gray-500 focus:border-gray-500 transition-colors";

    return (
        <div>
            <label className="block text-sm font-medium text-gray-500 mb-2">{label}</label>
            <div className="flex items-center justify-center space-x-3 text-lg font-medium text-gray-700">
                <input
                    type="number"
                    value={isNaN(equation.a) ? '' : equation.a}
                    onChange={handleInputChange('a')}
                    className={inputClasses}
                    aria-label={`${label} coefficient a`}
                />
                <span>x +</span>
                <input
                    type="number"
                    value={isNaN(equation.b) ? '' : equation.b}
                    onChange={handleInputChange('b')}
                    className={inputClasses}
                    aria-label={`${label} coefficient b`}
                />
                <span>y =</span>
                <input
                    type="number"
                    value={isNaN(equation.c) ? '' : equation.c}
                    onChange={handleInputChange('c')}
                    className={inputClasses}
                    aria-label={`${label} coefficient c`}
                />
            </div>
        </div>
    );
};

export default EquationInput;
   