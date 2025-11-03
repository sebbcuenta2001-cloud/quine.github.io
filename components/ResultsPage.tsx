import React, { useState, useMemo, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { WinningNumber } from '../types';
import { LOTTERIES } from '../constants';
import { formatDateShort } from '../utils/formatters';

const ChevronIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 transition-transform duration-200 ${className}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
  </svg>
);

const ResultsPage: React.FC = () => {
  const { 
    winningNumbers, 
    isProcessingPdf,
    pdfProcessingMessage,
    pdfProcessingError,
    processPdf,
    clearPdfError,
    lastProcessedDates,
    clearLastProcessedDates,
  } = useAppContext();

  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [openGroup, setOpenGroup] = useState<string | null>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    clearPdfError();
    clearLastProcessedDates();
    setFileError(null);
    const selectedFile = event.target.files?.[0];
    if (selectedFile && selectedFile.type === 'application/pdf') {
      setFile(selectedFile);
    } else {
      setFile(null);
      if (selectedFile) {
        setFileError("Por favor, seleccione un archivo PDF válido.");
      }
    }
  };

  const handleProcessPdf = async () => {
    if (!file) {
      setFileError("No se ha seleccionado ningún archivo.");
      return;
    }
    await processPdf(file);
    setFile(null); // Clear file input after processing starts
  };

  const groupedResults = useMemo(() => {
    const groups: Record<string, Record<string, WinningNumber[]>> = {};
    for (const wn of winningNumbers) {
      const key = `${wn.date} | ${wn.drawTime}`;
      if (!groups[key]) {
        groups[key] = {};
      }
      if (!groups[key][wn.lotteryId]) {
        groups[key][wn.lotteryId] = [];
      }
      groups[key][wn.lotteryId].push(wn);
    }
    return groups;
  }, [winningNumbers]);

  const sortedGroupEntries = useMemo(() => {
    return Object.entries(groupedResults).sort(([keyA], [keyB]) => {
      const [dateA, timeA] = keyA.split(' | ');
      const [dateB, timeB] = keyB.split(' | ');
      if (dateB !== dateA) return dateB.localeCompare(dateA);
      return timeB.localeCompare(timeA);
    });
  }, [groupedResults]);
  
  useEffect(() => {
      if (sortedGroupEntries.length > 0) {
          const mostRecentGroupKey = sortedGroupEntries[0][0];
          setOpenGroup(mostRecentGroupKey);
      }
  }, [sortedGroupEntries]);

  const toggleGroup = (groupKey: string) => {
    setOpenGroup(prevOpenGroup => (prevOpenGroup === groupKey ? null : groupKey));
  };

  return (
    <div className="bg-white p-4 rounded-lg shadow-md border border-gray-200">
      <h2 className="text-xl font-bold text-blue-600 border-b border-gray-300 pb-2 mb-4">Cargar y Ver Resultados</h2>
      
      <div className="mb-6 p-4 border border-dashed border-gray-300 rounded-lg bg-gray-50">
        <h3 className="font-bold text-lg text-gray-700 mb-2">Cargar Resultados desde PDF</h3>
        <p className="text-sm text-gray-500 mb-4">Seleccione un archivo PDF con los resultados de la quiniela. La IA analizará el documento y actualizará la tabla de números ganadores.</p>
        
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <label className="w-full sm:w-auto px-4 py-2 bg-white text-blue-600 rounded-md border border-blue-600 cursor-pointer hover:bg-blue-50 transition-colors">
            <span>{file ? 'Cambiar Archivo' : 'Seleccionar Archivo PDF'}</span>
            <input type="file" className="hidden" accept=".pdf" onChange={handleFileChange} disabled={isProcessingPdf}/>
          </label>
          {file && <span className="text-gray-600 text-sm truncate">{file.name}</span>}
          <button 
            onClick={handleProcessPdf} 
            disabled={!file || isProcessingPdf}
            className="w-full sm:w-auto px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition font-semibold terminal-button disabled:bg-blue-300 flex items-center justify-center gap-2"
          >
            {isProcessingPdf ? (
                <>
                <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                {pdfProcessingMessage}
                </>
            ) : "Procesar PDF con IA"}
          </button>
        </div>
        {(fileError || pdfProcessingError) && <p className="text-red-500 text-sm mt-3">{fileError || pdfProcessingError}</p>}
         {lastProcessedDates && !pdfProcessingError && (
            <div className="mt-4 p-3 bg-green-100 border border-green-300 rounded-lg text-green-800 text-sm">
                <p className="font-bold">¡Procesamiento exitoso!</p>
                <p>Se cargaron resultados para la(s) fecha(s): {lastProcessedDates.map(d => formatDateShort(new Date(d.replace(/-/g, '/')))).join(', ')}. Revise la pestaña de <strong>Reportes</strong> para ver los tickets ganadores.</p>
            </div>
        )}
      </div>

      <div>
        <h3 className="font-bold text-lg text-gray-700 mb-2">Resultados Cargados</h3>
        <div className="space-y-3">
            {sortedGroupEntries.length > 0 ? 
              sortedGroupEntries.map(([groupKey, lotteries]) => (
                 <div key={groupKey} className="border rounded-lg bg-gray-50 overflow-hidden shadow-sm">
                    <button 
                      onClick={() => toggleGroup(groupKey)} 
                      className="w-full text-left font-semibold text-blue-600 bg-gray-100 p-3 flex justify-between items-center hover:bg-gray-200 transition focus:outline-none"
                      aria-expanded={openGroup === groupKey}
                    >
                       <span>{groupKey}</span>
                       <ChevronIcon className={openGroup === groupKey ? 'rotate-180' : ''}/>
                    </button>
                    {openGroup === groupKey && (
                      <div className="p-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                          {Object.entries(lotteries)
                            .sort(([lotteryIdA], [lotteryIdB]) => {
                              const nameA = LOTTERIES.find(l => l.id === lotteryIdA)?.name || lotteryIdA;
                              const nameB = LOTTERIES.find(l => l.id === lotteryIdB)?.name || lotteryIdB;
                              return nameA.localeCompare(nameB);
                            })
                            .map(([lotteryId, results]) => {
                                  // FIX: Add type assertion to `results` to fix "Property 'find' does not exist on type 'unknown'" error.
                                  const primerPuesto = (results as WinningNumber[]).find(r => r.position === 1);
                                  const lotteryName = LOTTERIES.find(l => l.id === lotteryId)?.name || lotteryId;

                                  return (
                                      <div key={lotteryId} className="border rounded-lg p-3 shadow-sm bg-white hover:shadow-md transition-shadow duration-200">
                                          <h5 className="font-bold text-sm text-gray-700 text-center truncate mb-2">{lotteryName}</h5>
                                          <div className="bg-gray-50 rounded p-2 text-center border border-gray-200">
                                              {primerPuesto ? (
                                                  <>
                                                      <p className="text-xs text-gray-500">1° Puesto</p>
                                                      <p className="text-3xl font-bold font-mono text-blue-600 tracking-wider">{primerPuesto.number}</p>
                                                  </>
                                              ) : (
                                                  <p className="text-gray-400 text-lg font-semibold">-</p>
                                              )}
                                          </div>
                                      </div>
                                  );
                            })}
                        </div>
                      </div>
                    )}
                 </div>
                ))
              : <div className="text-center p-8 border-2 border-dashed rounded-lg">
                  <p className="text-gray-500">No hay resultados cargados.</p>
                  <p className="text-sm text-gray-400 mt-1">Utilice el formulario de arriba para procesar un PDF.</p>
                </div>
            }
        </div>
      </div>
    </div>
  );
};

export default ResultsPage;
