import React, { createContext, useContext, useState, ReactNode, useCallback, useMemo } from 'react';
import { Ticket, WinningNumber, Bet } from '../types';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { VENDOR_ID, LOTTERIES } from '../constants';
import { GoogleGenAI, Type } from "@google/genai";


interface AppContextType {
  tickets: Ticket[];
  winningNumbers: WinningNumber[];
  addTicket: (bets: Bet[], selectedLotteries: Record<string, string[]>) => Ticket;
  voidTicket: (ticketId: number) => void;
  markTicketAsPaid: (ticketId: number) => void;
  getLastTicketBets: () => Bet[];
  loadWinningNumbers: (newNumbers: WinningNumber[]) => void;
  isProcessingPdf: boolean;
  pdfProcessingMessage: string;
  pdfProcessingError: string | null;
  processPdf: (file: File) => Promise<void>;
  clearPdfError: () => void;
  lastProcessedDates: string[] | null;
  clearLastProcessedDates: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [tickets, setTickets] = useLocalStorage<Ticket[]>('quiniela_tickets', []);
  const [winningNumbers, setWinningNumbers] = useLocalStorage<WinningNumber[]>('quiniela_winning_numbers', []);
  const [isProcessingPdf, setIsProcessingPdf] = useState(false);
  const [pdfProcessingMessage, setPdfProcessingMessage] = useState('');
  const [pdfProcessingError, setPdfProcessingError] = useState<string | null>(null);
  const [lastProcessedDates, setLastProcessedDates] = useState<string[] | null>(null);

  const getNextTicketId = useCallback(() => {
    if (tickets.length === 0) return 5970;
    return Math.max(...tickets.map(t => t.id)) + 1;
  }, [tickets]);

  const calculateWinningsForBet = useCallback((bet: Bet, selectedLotteries: Record<string, string[]>, allWinningNumbers: WinningNumber[]): number => {
    let winnings = 0;
    // For simplicity in this context, we assume bets are for "today".
    // A more robust implementation might store the bet date on the ticket.
    const betDate = new Date().toISOString().split('T')[0];

    Object.entries(selectedLotteries).forEach(([drawTime, lotteryIds]) => {
      lotteryIds.forEach(lotteryId => {
        const winningEntry = allWinningNumbers.find(wn => 
            wn.date.startsWith(betDate.substring(0,4)) && // Match year
            wn.lotteryId === lotteryId &&
            wn.drawTime === drawTime &&
            (bet.number.endsWith(wn.number.slice(-bet.number.length))) &&
            (bet.position.includes('-') ? (
                parseInt(wn.position.toString()) >= parseInt(bet.position.split('-')[0]) &&
                parseInt(wn.position.toString()) <= parseInt(bet.position.split('-')[1])
            ) : wn.position === parseInt(bet.position))
        );

        if (winningEntry) {
          // Simplified prize logic
          if (bet.number.length === 2) winnings += bet.amount * 7;
          if (bet.number.length === 3) winnings += bet.amount * 60;
          if (bet.number.length === 4) winnings += bet.amount * 350;
        }
      });
    });
    return winnings;
  }, []);

  const addTicket = useCallback((bets: Bet[], selectedLotteries: Record<string, string[]>): Ticket => {
    const totalAmount = bets.reduce((sum, bet) => sum + bet.amount, 0) * Object.values(selectedLotteries).flat().length;
    let totalWinnings = 0;
    
    bets.forEach(bet => {
        totalWinnings += calculateWinningsForBet(bet, selectedLotteries, winningNumbers);
    });

    const newTicket: Ticket = {
      id: getNextTicketId(),
      vendorId: VENDOR_ID,
      createdAt: new Date(),
      bets,
      selectedLotteries,
      totalAmount,
      isVoid: false,
      isPaid: false,
      winnings: totalWinnings, // Note: This is a snapshot at time of creation
    };
    setTickets(prevTickets => [...prevTickets, newTicket]);
    return newTicket;
  }, [calculateWinningsForBet, getNextTicketId, setTickets, winningNumbers]);

  const voidTicket = useCallback((ticketId: number) => {
    setTickets(prevTickets =>
      prevTickets.map(ticket =>
        ticket.id === ticketId ? { ...ticket, isVoid: true, totalAmount: 0, winnings: 0 } : ticket
      )
    );
  }, [setTickets]);

  const markTicketAsPaid = useCallback((ticketId: number) => {
    setTickets(prevTickets =>
        prevTickets.map(ticket =>
            ticket.id === ticketId ? { ...ticket, isPaid: true } : ticket
        )
    );
  }, [setTickets]);
  
  const getLastTicketBets = useCallback((): Bet[] => {
    if (tickets.length === 0) return [];
    const lastValidTicket = [...tickets].reverse().find(t => !t.isVoid);
    return lastValidTicket ? lastValidTicket.bets : [];
  }, [tickets]);

  const loadWinningNumbers = useCallback((newNumbers: WinningNumber[]) => {
      setWinningNumbers(prevNumbers => {
          const newNumberMap = new Map<string, WinningNumber>();
          // Add new numbers to the map, overwriting duplicates, ensuring latest data
          [...prevNumbers, ...newNumbers].forEach(num => {
              const key = `${num.date}-${num.drawTime}-${num.lotteryId}-${num.position}`;
              newNumberMap.set(key, num);
          });
          return Array.from(newNumberMap.values());
      });
  }, [setWinningNumbers]);

  const processPdf = useCallback(async (file: File) => {
    setIsProcessingPdf(true);
    setPdfProcessingMessage('Codificando archivo...');
    setPdfProcessingError(null);
    setLastProcessedDates(null);

    const blobToBase64 = (blob: Blob): Promise<string> => {
        return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onloadend = () => {
            const base64String = reader.result as string;
            resolve(base64String.split(',')[1]);
          };
          reader.onerror = reject;
          reader.readAsDataURL(blob);
        });
    };

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
      const base64Pdf = await blobToBase64(file);

      const lotteryMapping = LOTTERIES.map(l => `${l.name} (${l.id})`).join(', ');

      setPdfProcessingMessage('Enviando a la IA...');
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: {
            parts: [
                { text: `Extrae todos los números ganadores del documento PDF proporcionado. Los resultados son de la Quiniela Argentina. Formatea la salida como un array JSON de objetos. Cada objeto debe tener las siguientes propiedades: "lotteryId" (string), "drawTime" (string, en formato 'HH:mm'), "date" (string, en formato 'YYYY-MM-DD'), "position" (number, del 1 al 20), y "number" (string, debe tener 4 dígitos, rellenar con ceros a la izquierda si es necesario). Utiliza el siguiente mapeo para "lotteryId": ${lotteryMapping}. Asegúrate de que el JSON sea válido y devuelve únicamente el array JSON sin ningún texto o formato adicional.` },
                {
                    inlineData: {
                        mimeType: 'application/pdf',
                        data: base64Pdf,
                    },
                },
            ],
        },
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        lotteryId: { type: Type.STRING },
                        drawTime: { type: Type.STRING },
                        date: { type: Type.STRING },
                        position: { type: Type.INTEGER },
                        number: { type: Type.STRING },
                    },
                    required: ["lotteryId", "drawTime", "date", "position", "number"],
                }
            }
        }
      });
      
      setPdfProcessingMessage('Interpretando resultados...');
      let jsonText = response.text.trim();
      
      if (jsonText.startsWith('```json')) {
        jsonText = jsonText.substring(7, jsonText.length - 3).trim();
      } else if (jsonText.startsWith('```')) {
         jsonText = jsonText.substring(3, jsonText.length - 3).trim();
      }

      let parsedData: any[];
      try {
        parsedData = JSON.parse(jsonText);
      } catch (parseError) {
          console.error("Failed to parse JSON from AI. Response text:", jsonText);
          throw new Error("La IA devolvió una respuesta inesperada. Verifique que el PDF contenga resultados de quiniela claros.");
      }
      
      if (Array.isArray(parsedData)) {
        const isValid = parsedData.every(item => 
            item && typeof item === 'object' &&
            'lotteryId' in item && 'drawTime' in item && 'date' in item && 'position' in item && 'number' in item
        );
        if(isValid) {
            loadWinningNumbers(parsedData as WinningNumber[]);
            if (parsedData.length > 0) {
                const dates = [...new Set(parsedData.map(item => item.date))].sort((a,b) => new Date(b).getTime() - new Date(a).getTime());
                setLastProcessedDates(dates);
            }
        } else {
            throw new Error("El formato de los datos extraídos por la IA no es válido.");
        }
      } else {
        throw new Error("La respuesta de la IA no fue un array JSON.");
      }
    } catch (e) {
      console.error("Error procesando el PDF:", e);
      if (e instanceof Error) {
        setPdfProcessingError(e.message);
      } else {
        setPdfProcessingError("Ocurrió un error desconocido. Por favor, intente de nuevo.");
      }
    } finally {
      setIsProcessingPdf(false);
      setPdfProcessingMessage('');
    }
  }, [loadWinningNumbers]);

  const clearPdfError = useCallback(() => {
    setPdfProcessingError(null);
  }, []);

  const clearLastProcessedDates = useCallback(() => {
    setLastProcessedDates(null);
  }, []);

  const value = useMemo(() => ({
    tickets,
    winningNumbers,
    addTicket,
    voidTicket,
    markTicketAsPaid,
    getLastTicketBets,
    loadWinningNumbers,
    isProcessingPdf,
    pdfProcessingMessage,
    pdfProcessingError,
    processPdf,
    clearPdfError,
    lastProcessedDates,
    clearLastProcessedDates,
  }), [tickets, winningNumbers, addTicket, voidTicket, markTicketAsPaid, getLastTicketBets, loadWinningNumbers, isProcessingPdf, pdfProcessingMessage, pdfProcessingError, processPdf, clearPdfError, lastProcessedDates, clearLastProcessedDates]);

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
