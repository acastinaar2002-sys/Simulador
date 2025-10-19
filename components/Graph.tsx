
import React from 'react';
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend, ReferenceDot } from 'recharts';
import { Equation, Solution } from '../types';

interface GraphProps {
    eq1: Equation;
    eq2: Equation;
    solution: Solution;
}

const Graph: React.FC<GraphProps> = ({ eq1, eq2, solution }) => {
    
    const generatePoints = (eq: Equation, xRange: [number, number]) => {
        const { a, b, c } = eq;
        if (b === 0) { // Vertical line x = c/a
            const x = c / a;
            return [{ x, y: -1000 }, { x, y: 1000 }]; // Effectively a vertical line
        }
        
        const points = [];
        for (let x = xRange[0]; x <= xRange[1]; x += 1) {
            const y = (c - a * x) / b;
            points.push({ x, y });
        }
        return points;
    };
    
    const { x: solX, y: solY } = solution;
    const xCenter = solX !== undefined ? solX : 0;
    const xRange: [number, number] = [xCenter - 10, xCenter + 10];
    
    const data1 = generatePoints(eq1, xRange);
    const data2 = generatePoints(eq2, xRange);

    // Combine data for charting, recharts needs a single data array
    const combinedData = [];
    const xValues = new Set([...data1.map(p => p.x), ...data2.map(p => p.x)]);
    
    for(const x of Array.from(xValues).sort((a,b) => a-b)) {
        const point1 = data1.find(p => p.x === x);
        const point2 = data2.find(p => p.x === x);
        combinedData.push({
            x: x,
            y1: point1 ? point1.y : null,
            y2: point2 ? point2.y : null,
        });
    }

    const yValues = [...combinedData.map(d => d.y1), ...combinedData.map(d => d.y2)].filter(y => y !== null) as number[];
    const minY = Math.min(...yValues, solY !== undefined ? solY - 5 : -10);
    const maxY = Math.max(...yValues, solY !== undefined ? solY + 5 : 10);
    const domainY: [number, number] = [Math.floor(minY), Math.ceil(maxY)];

    return (
        <ResponsiveContainer width="100%" height="100%">
            <LineChart data={combinedData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis 
                    dataKey="x" 
                    type="number"
                    domain={xRange}
                    stroke="#6b7280"
                    tick={{ fontSize: 12 }}
                />
                <YAxis 
                    type="number"
                    domain={domainY}
                    stroke="#6b7280"
                    tick={{ fontSize: 12 }}
                />
                <Tooltip 
                    formatter={(value: number, name: string) => [value.toFixed(2), name === 'y1' ? 'Ecuación 1' : 'Ecuación 2']}
                    labelFormatter={(label: number) => `x: ${label.toFixed(2)}`}
                />
                <Legend formatter={(value) => value === 'y1' ? 'Ecuación 1' : 'Ecuación 2'} />
                
                <Line type="monotone" dataKey="y1" stroke="#3b82f6" strokeWidth={2} dot={false} connectNulls />
                <Line type="monotone" dataKey="y2" stroke="#ef4444" strokeWidth={2} dot={false} connectNulls />

                {solution.type === 'UNIQUE' && solX !== undefined && solY !== undefined && (
                    <ReferenceDot x={solX} y={solY} r={5} fill="#10b981" stroke="white" />
                )}
            </LineChart>
        </ResponsiveContainer>
    );
};

export default Graph;
   