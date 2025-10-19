
export interface Equation {
    a: number;
    b: number;
    c: number;
}

export interface SolutionSteps {
    reduction: string[];
    equalization: string[];
    substitution: string[];
}

export type SolutionType = 'UNIQUE' | 'INFINITE' | 'NONE';

export interface Solution {
    type: SolutionType;
    classification: string;
    lineType: string;
    x?: number;
    y?: number;
    steps: SolutionSteps;
}

export interface HistoryEntry {
    id: number;
    eq1: Equation;
    eq2: Equation;
    solution: Solution;
}
   