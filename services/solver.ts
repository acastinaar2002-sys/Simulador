
import { Equation, Solution, SolutionSteps, SolutionType } from '../types';

const formatNumber = (n: number): string => {
    return Number.isInteger(n) ? n.toString() : n.toFixed(2);
};

const formatSign = (n: number): string => {
    return n < 0 ? `- ${formatNumber(Math.abs(n))}` : `+ ${formatNumber(n)}`;
}

const formatEquation = (eq: Equation): string => {
    const xPart = `${formatNumber(eq.a)}x`;
    const yPart = `${formatSign(eq.b)}y`;
    return `${xPart} ${yPart} = ${formatNumber(eq.c)}`;
};


export const solveSystem = (eq1: Equation, eq2: Equation): Solution => {
    const { a: a1, b: b1, c: c1 } = eq1;
    const { a: a2, b: b2, c: c2 } = eq2;

    const D = a1 * b2 - a2 * b1;
    const Dx = c1 * b2 - c2 * b1;
    const Dy = a1 * c2 - a2 * c1;

    let type: SolutionType;
    let classification: string;
    let lineType: string;
    let x: number | undefined;
    let y: number | undefined;
    
    if (D !== 0) {
        type = 'UNIQUE';
        classification = 'Compatible determinado';
        lineType = 'Secantes (una solución única)';
        x = Dx / D;
        y = Dy / D;
    } else {
        if (Dx === 0 && Dy === 0) {
            type = 'INFINITE';
            classification = 'Compatible indeterminado';
            lineType = 'Coincidentes (infinitas soluciones)';
        } else {
            type = 'NONE';
            classification = 'Incompatible';
            lineType = 'Paralelas (sin solución)';
        }
    }

    const steps = generateSteps(eq1, eq2, { type, x, y, D });

    return { type, classification, lineType, x, y, steps };
};

interface SolveInfo {
    type: SolutionType;
    x?: number;
    y?: number;
    D: number;
}

const generateSteps = (eq1: Equation, eq2: Equation, solveInfo: SolveInfo): SolutionSteps => {
    return {
        reduction: generateReductionSteps(eq1, eq2, solveInfo),
        equalization: generateEqualizationSteps(eq1, eq2, solveInfo),
        substitution: generateSubstitutionSteps(eq1, eq2, solveInfo),
    };
};

// --- Step Generation for each method ---

const generateReductionSteps = (eq1: Equation, eq2: Equation, { type, x, y }: SolveInfo): string[] => {
    const steps: string[] = [];
    const { a: a1, b: b1, c: c1 } = eq1;
    const { a: a2, b: b2, c: c2 } = eq2;

    steps.push(`1. Preparamos el sistema:\n(1) ${formatEquation(eq1)}\n(2) ${formatEquation(eq2)}`);

    if (type !== 'UNIQUE') {
        steps.push(`2. Multiplicamos la ecuación (1) por ${formatNumber(a2)} y la ecuación (2) por ${formatNumber(-a1)} para eliminar 'x'.`);
        steps.push(`Esto resulta en un sistema donde los coeficientes son proporcionales, indicando que las líneas son ${type === 'INFINITE' ? 'coincidentes' : 'paralelas'}.`);
        if (type === 'INFINITE') steps.push(`0 = 0. El sistema tiene infinitas soluciones.`);
        if (type === 'NONE') steps.push(`0 = k (donde k!=0). El sistema no tiene solución.`);
        return steps;
    }
    
    steps.push(`2. Multiplicamos la ecuación (1) por ${formatNumber(a2)} y la (2) por ${formatNumber(-a1)} para eliminar 'x'.`);
    const new_c1 = c1 * a2;
    const new_b1 = b1 * a2;
    const new_c2 = c2 * -a1;
    const new_b2 = b2 * -a1;
    steps.push(`   ${formatNumber(a1*a2)}x ${formatSign(new_b1)}y = ${formatNumber(new_c1)}\n   ${formatNumber(a2*-a1)}x ${formatSign(new_b2)}y = ${formatNumber(new_c2)}`);

    steps.push(`3. Sumamos las dos nuevas ecuaciones.`);
    const sum_b = new_b1 + new_b2;
    const sum_c = new_c1 + new_c2;
    steps.push(`   (${formatNumber(new_b1)} + ${formatNumber(new_b2)})y = ${formatNumber(new_c1)} + ${formatNumber(new_c2)}`);
    steps.push(`   ${formatNumber(sum_b)}y = ${formatNumber(sum_c)}`);

    steps.push(`4. Despejamos 'y'.`);
    steps.push(`   y = ${formatNumber(sum_c)} / ${formatNumber(sum_b)} => y = ${formatNumber(y!)}`);

    steps.push(`5. Sustituimos y=${formatNumber(y!)} en la ecuación (1) para encontrar 'x'.`);
    steps.push(`   ${formatNumber(a1)}x + ${formatNumber(b1)}(${formatNumber(y!)}) = ${formatNumber(c1)}`);
    steps.push(`   ${formatNumber(a1)}x = ${formatNumber(c1)} - ${formatNumber(b1 * y!)}`);
    steps.push(`   x = ${formatNumber(c1 - b1 * y!)} / ${formatNumber(a1)} => x = ${formatNumber(x!)}`);
    
    steps.push(`Solución: x = ${formatNumber(x!)}, y = ${formatNumber(y!)}`);
    return steps;
};


const generateEqualizationSteps = (eq1: Equation, eq2: Equation, { type, x, y }: SolveInfo): string[] => {
    const steps: string[] = [];
    const { a: a1, b: b1, c: c1 } = eq1;
    const { a: a2, b: b2, c: c2 } = eq2;
    
    steps.push(`1. Preparamos el sistema:\n(1) ${formatEquation(eq1)}\n(2) ${formatEquation(eq2)}`);
    
    if (b1 === 0 || b2 === 0) {
        steps.push("El método de igualación es complejo cuando una variable tiene coeficiente cero. Se recomienda otro método.");
        if (type === 'UNIQUE') steps.push(`Solución: x = ${formatNumber(x!)}, y = ${formatNumber(y!)}`);
        return steps;
    }

    steps.push("2. Despejamos 'y' en ambas ecuaciones.");
    steps.push(`(1) y = (${formatNumber(c1)} - ${formatNumber(a1)}x) / ${formatNumber(b1)}`);
    steps.push(`(2) y = (${formatNumber(c2)} - ${formatNumber(a2)}x) / ${formatNumber(b2)}`);
    
    if (type !== 'UNIQUE') {
        steps.push(`3. Al igualar, las variables 'x' se cancelan, resultando en una identidad o una contradicción, lo que indica que las líneas son ${type === 'INFINITE' ? 'coincidentes' : 'paralelas'}.`);
        if (type === 'INFINITE') steps.push(`${formatNumber(c1/b1)} = ${formatNumber(c2/b2)}. El sistema tiene infinitas soluciones.`);
        if (type === 'NONE') steps.push(`${formatNumber(c1/b1)} != ${formatNumber(c2/b2)}. El sistema no tiene solución.`);
        return steps;
    }

    steps.push("3. Igualamos las dos expresiones para 'y'.");
    steps.push(`(${formatNumber(c1)} - ${formatNumber(a1)}x) / ${formatNumber(b1)} = (${formatNumber(c2)} - ${formatNumber(a2)}x) / ${formatNumber(b2)}`);
    
    steps.push("4. Resolvemos para 'x'.");
    steps.push(`${formatNumber(b2)}(${formatNumber(c1)} - ${formatNumber(a1)}x) = ${formatNumber(b1)}(${formatNumber(c2)} - ${formatNumber(a2)}x)`);
    steps.push(`${formatNumber(b2*c1)} - ${formatNumber(b2*a1)}x = ${formatNumber(b1*c2)} - ${formatNumber(b1*a2)}x`);
    const x_coeff = b1 * a2 - b2 * a1;
    const const_term = b1 * c2 - b2 * c1;
    steps.push(`${formatNumber(x_coeff)}x = ${formatNumber(const_term)}`);
    steps.push(`x = ${formatNumber(const_term)} / ${formatNumber(x_coeff)} => x = ${formatNumber(x!)}`);

    steps.push(`5. Sustituimos x=${formatNumber(x!)} en la primera ecuación despejada para 'y'.`);
    steps.push(`y = (${formatNumber(c1)} - ${formatNumber(a1)} * ${formatNumber(x!)}) / ${formatNumber(b1)}`);
    steps.push(`y = ${formatNumber(c1 - a1*x!)} / ${formatNumber(b1)} => y = ${formatNumber(y!)}`);

    steps.push(`Solución: x = ${formatNumber(x!)}, y = ${formatNumber(y!)}`);
    return steps;
};

const generateSubstitutionSteps = (eq1: Equation, eq2: Equation, { type, x, y }: SolveInfo): string[] => {
    const steps: string[] = [];
    const { a: a1, b: b1, c: c1 } = eq1;
    const { a: a2, b: b2, c: c2 } = eq2;
    
    steps.push(`1. Preparamos el sistema:\n(1) ${formatEquation(eq1)}\n(2) ${formatEquation(eq2)}`);

    if (b1 === 0) {
        steps.push("El método de sustitución es complejo cuando una variable tiene coeficiente cero. Se recomienda otro método.");
        if (type === 'UNIQUE') steps.push(`Solución: x = ${formatNumber(x!)}, y = ${formatNumber(y!)}`);
        return steps;
    }

    steps.push("2. Despejamos 'y' de la ecuación (1).");
    steps.push(`y = (${formatNumber(c1)} - ${formatNumber(a1)}x) / ${formatNumber(b1)}`);

    steps.push("3. Sustituimos esta expresión para 'y' en la ecuación (2).");
    steps.push(`${formatNumber(a2)}x + ${formatNumber(b2)} * ((${formatNumber(c1)} - ${formatNumber(a1)}x) / ${formatNumber(b1)}) = ${formatNumber(c2)}`);

    if (type !== 'UNIQUE') {
        steps.push(`4. Al resolver, las variables 'x' se cancelan, resultando en una identidad o una contradicción, lo que indica que las líneas son ${type === 'INFINITE' ? 'coincidentes' : 'paralelas'}.`);
        if (type === 'INFINITE') steps.push(`Una identidad como ${formatNumber(c2)} = ${formatNumber(c2)}. El sistema tiene infinitas soluciones.`);
        if (type === 'NONE') steps.push(`Una contradicción. El sistema no tiene solución.`);
        return steps;
    }

    steps.push("4. Resolvemos para 'x'.");
    steps.push(`Multiplicamos por ${formatNumber(b1)} para eliminar el denominador:`);
    steps.push(`${formatNumber(a2*b1)}x + ${formatNumber(b2)}(${formatNumber(c1)} - ${formatNumber(a1)}x) = ${formatNumber(c2*b1)}`);
    steps.push(`${formatNumber(a2*b1)}x + ${formatNumber(b2*c1)} - ${formatNumber(b2*a1)}x = ${formatNumber(c2*b1)}`);
    const x_coeff = a2*b1 - b2*a1;
    const const_term = c2*b1 - b2*c1;
    steps.push(`${formatNumber(x_coeff)}x = ${formatNumber(const_term)}`);
    steps.push(`x = ${formatNumber(const_term)} / ${formatNumber(x_coeff)} => x = ${formatNumber(x!)}`);

    steps.push(`5. Sustituimos x=${formatNumber(x!)} en la expresión despejada para 'y'.`);
    steps.push(`y = (${formatNumber(c1)} - ${formatNumber(a1)} * ${formatNumber(x!)}) / ${formatNumber(b1)}`);
    steps.push(`y = ${formatNumber(c1 - a1*x!)} / ${formatNumber(b1)} => y = ${formatNumber(y!)}`);
    
    steps.push(`Solución: x = ${formatNumber(x!)}, y = ${formatNumber(y!)}`);
    return steps;
};
   