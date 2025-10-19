
import React from 'react';
import ReactDOM from 'react-dom/client';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { HistoryEntry, Solution } from '../types';
import Graph from '../components/Graph';


const PdfReport: React.FC<{ entry: HistoryEntry }> = ({ entry }) => {
    const { eq1, eq2, solution } = entry;
    const { steps } = solution;

    const formatEquation = (eq: any) => `${eq.a}x + ${eq.b}y = ${eq.c}`;

    const renderSteps = (methodSteps: string[]) => (
        <div className="mt-2 text-sm text-gray-700 whitespace-pre-wrap font-mono">
            {methodSteps.join('\n\n')}
        </div>
    );

    return (
        <div id="pdf-content" className="p-8 bg-white text-gray-900" style={{ width: '210mm', minHeight: '297mm' }}>
            <h1 className="text-3xl font-bold mb-2">Reporte del Sistema de Ecuaciones</h1>
            <p className="text-gray-500 mb-6">{new Date().toLocaleString()}</p>
            
            <div className="mb-6">
                <h2 className="text-xl font-semibold border-b pb-2 mb-2">Ecuaciones</h2>
                <p className="font-mono text-lg">Ecuación 1: {formatEquation(eq1)}</p>
                <p className="font-mono text-lg">Ecuación 2: {formatEquation(eq2)}</p>
            </div>
            
            <div className="mb-6">
                <h2 className="text-xl font-semibold border-b pb-2 mb-2">Resultado</h2>
                <p><strong>Clasificación:</strong> {solution.classification}</p>
                <p><strong>Tipo de Rectas:</strong> {solution.lineType}</p>
                {solution.type === 'UNIQUE' && (
                    <p className="font-bold text-lg mt-2">
                        Solución: x = {solution.x?.toFixed(2)}, y = {solution.y?.toFixed(2)}
                    </p>
                )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                    <h2 className="text-xl font-semibold border-b pb-2 mb-3">Método de Reducción</h2>
                    {renderSteps(steps.reduction)}
                    
                    <h2 className="text-xl font-semibold border-b pb-2 mb-3 mt-6">Método de Igualación</h2>
                    {renderSteps(steps.equalization)}
                    
                    <h2 className="text-xl font-semibold border-b pb-2 mb-3 mt-6">Método de Sustitución</h2>
                    {renderSteps(steps.substitution)}
                </div>
                <div>
                    <h2 className="text-xl font-semibold border-b pb-2 mb-3">Representación Gráfica</h2>
                    <div className="w-full h-96 border rounded-lg p-2">
                         <Graph eq1={eq1} eq2={eq2} solution={solution} />
                    </div>
                </div>
            </div>

        </div>
    );
};


export const generatePdf = async (entry: HistoryEntry) => {
    const tempContainer = document.createElement('div');
    tempContainer.style.position = 'absolute';
    tempContainer.style.left = '-9999px';
    document.body.appendChild(tempContainer);

    // Use a temporary root to render the component
    const root = ReactDOM.createRoot(tempContainer);
    root.render(<PdfReport entry={entry} />);
    
    // Allow content to render before capturing
    await new Promise(resolve => setTimeout(resolve, 500));

    const content = tempContainer.querySelector<HTMLElement>('#pdf-content');
    if (!content) {
        console.error("PDF content element not found");
        document.body.removeChild(tempContainer);
        return;
    }

    const canvas = await html2canvas(content, {
        scale: 2, // Higher scale for better quality
        useCORS: true,
    });

    const imgData = canvas.toDataURL('image/png');
    
    const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
    });

    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();
    const imgWidth = canvas.width;
    const imgHeight = canvas.height;
    const ratio = imgWidth / imgHeight;
    
    let finalImgWidth = pdfWidth;
    let finalImgHeight = pdfWidth / ratio;
    
    // If the image height exceeds the page height, scale by height instead
    if (finalImgHeight > pdfHeight) {
        finalImgHeight = pdfHeight;
        finalImgWidth = pdfHeight * ratio;
    }

    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight); // Fit to page
    pdf.save(`reporte-ecuaciones-${entry.id}.pdf`);

    // Clean up
    root.unmount();
    document.body.removeChild(tempContainer);
};
   