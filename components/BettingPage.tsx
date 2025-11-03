
import React, { useState, useRef, useCallback } from 'react';
import { LOTTERIES, DRAW_TIMES } from '../constants';
import { Bet, BetType } from '../types';
import { useAppContext } from '../context/AppContext';
import TicketModal from './TicketModal';
import { Ticket } from '../types';
import RepeatIcon from './icons/RepeatIcon';
import { useClock } from '../hooks/useClock';

interface KeypadProps {
  onKeyPress: (key: string) => void;
}

const Keypad: React.FC<KeypadProps> = ({ onKeyPress }) => {
  const keys = [
    '7', '8', '9',
    '4', '5', '6',
    '1', '2', '3',
    '0', '⌫', 'BAJADA',
  ];

  return (
    <div className="my-4">
      <div className="keypad">
        {keys.map((key) => (
          <button
            key={key}
            onClick={() => onKeyPress(key)}
            className={`keypad-btn ${isNaN(parseInt(key)) ? 'function-btn' : ''} ${key === 'BAJADA' ? 'bajada-btn' : ''}`}
            aria-label={key === '⌫' ? 'Borrar' : key === 'BAJADA' ? 'Bajada' : `Número ${key}`}
          >
            <span>{key}</span>
          </button>
        ))}
      </div>
      <button 
        onClick={() => onKeyPress('LIMPIAR')} 
        className="keypad-btn function-btn w-full mt-3"
        aria-label="Limpiar"
      >
        <span>LIMPIAR</span>
      </button>
    </div>
  );
};


const BettingPage: React.FC = () => {
  const { addTicket, getLastTicketBets } = useAppContext();
  const currentTime = useClock();

  const lotteryExclusions: Record<string, string[]> = {
    '10:15': ['MIS', 'TUC', 'SAL', 'ORO'],
    '10:30': ['NAC', 'PRO', 'CHA', 'NQN', 'RIO', 'SAN', 'JUJ', 'FOR', 'MZA', 'CTE', 'SFE', 'COR', 'TUC', 'SAL', 'ORO'],
  };

  const [selectedLotteries, setSelectedLotteries] = useState<Record<string, string[]>>({});
  const [currentBets, setCurrentBets] = useState<Bet[]>([]);
  const [betType, setBetType] = useState<BetType>(BetType.QUINIELA);

  const [number, setNumber] = useState('');
  const [position, setPosition] = useState('');
  const [amount, setAmount] = useState('');
  const [isRedoblonaOutside, setIsRedoblonaOutside] = useState(false);
  
  const [generatedTicket, setGeneratedTicket] = useState<Ticket | null>(null);
  const [activeInput, setActiveInput] = useState<'number' | 'position' | 'amount'>('number');

  const isSunday = currentTime.getDay() === 0;
  // TODO: Add holidays from a calendar API or a predefined list
  const isBettingClosedForDay = isSunday;


  const handleLotteryToggle = (time: string, id: string) => {
    setSelectedLotteries(prev => {
      const newSelection = { ...prev };
      const timeSelection = newSelection[time] || [];
      if (timeSelection.includes(id)) {
        newSelection[time] = timeSelection.filter(lId => lId !== id);
      } else {
        newSelection[time] = [...timeSelection, id];
      }
      if (newSelection[time].length === 0) {
        delete newSelection[time];
      }
      return newSelection;
    });
  };

  const handleSelectAllForTime = (time: string) => {
    setSelectedLotteries(prev => {
      const newSelection = { ...prev };
      const exclusionsForTime = lotteryExclusions[time] || [];
      const availableLotteries = LOTTERIES.filter(l => !exclusionsForTime.includes(l.id));
      const availableIds = availableLotteries.map(l => l.id);
      
      const currentlySelected = newSelection[time] || [];
      
      const areAllSelected = availableIds.every(id => currentlySelected.includes(id)) && currentlySelected.length === availableIds.length;

      if (areAllSelected) {
         delete newSelection[time];
      } else {
        newSelection[time] = availableIds;
      }
      return newSelection;
    });
  };

  const handleSelectAllForLottery = (id: string) => {
     setSelectedLotteries(prev => {
        const newSelection = { ...prev };
        const availableTimes = DRAW_TIMES.filter(t => !lotteryExclusions[t.time]?.includes(id)).map(t => t.time);
      
        const isAllSelected = availableTimes.every(time => newSelection[time]?.includes(id));
        
        availableTimes.forEach(time => {
            const timeSelection = newSelection[time] ? [...newSelection[time]] : [];
            if (isAllSelected) {
                newSelection[time] = timeSelection.filter(lId => lId !== id);
            } else {
                if (!timeSelection.includes(id)) {
                    newSelection[time] = [...timeSelection, id];
                }
            }
            if (newSelection[time]?.length === 0) {
                delete newSelection[time];
            }
        });
        return newSelection;
    });
  };

  const clearBetForm = useCallback(() => {
    setNumber('');
    setPosition('');
    setAmount('');
    setIsRedoblonaOutside(false);
    setActiveInput('number');
  }, []);
  
  const handleAddBet = useCallback(() => {
    if (!number || !position || !amount || parseFloat(amount) <= 0) {
      alert("Por favor, complete todos los campos de la apuesta.");
      return;
    }
    const newBet: Bet = {
      id: crypto.randomUUID(),
      type: betType,
      number,
      position,
      amount: parseFloat(amount),
      isRedoblonaOutside: betType === BetType.REDOBLONA ? isRedoblonaOutside : undefined,
    };
    setCurrentBets(prev => [...prev, newBet]);
    clearBetForm();
  }, [number, position, amount, betType, isRedoblonaOutside, clearBetForm]);

 const handleKeypadPress = (key: string) => {
    const setters = {
      number: setNumber,
      position: setPosition,
      amount: setAmount,
    };
    const values = { number, position, amount };

    const setter = setters[activeInput];
    const currentValue = values[activeInput];

    if (key === 'BAJADA') {
      if (activeInput === 'number') {
        // If number input is empty and there are pending bets, operate on the last bet
        if (currentValue.length === 0 && currentBets.length > 0) {
            const lastBet = currentBets[currentBets.length - 1];
            if (lastBet.number.length > 2) {
                const newNumber = lastBet.number.slice(1);
                const newBet: Bet = {
                    ...lastBet,
                    id: crypto.randomUUID(),
                    number: newNumber,
                };
                setCurrentBets(prev => [...prev, newBet]);
            }
        } 
        // Otherwise, operate on the input field value as before
        else if (currentValue.length > 2) {
            setter(currentValue.slice(1));
        }
      }
    } else if (key === '⌫') {
      setter(currentValue.slice(0, -1));
    } else if (key === 'LIMPIAR') {
      setter('');
    } else if (!isNaN(parseInt(key))) { // Is a number
      if (activeInput === 'number' && (currentValue + key).length > 4) return;
      setter(currentValue + key);
    }
  };
  
  const handleFinalize = () => {
    if (currentBets.length === 0) {
      alert("No hay apuestas para finalizar.");
      return;
    }
    if (Object.keys(selectedLotteries).length === 0) {
      alert("Seleccione al menos una lotería.");
      return;
    }
    const ticket = addTicket(currentBets, selectedLotteries);
    setGeneratedTicket(ticket);
    setCurrentBets([]);
    setSelectedLotteries({});
    clearBetForm();
  };

  const handleRepeatLast = () => {
    const lastBets = getLastTicketBets();
    if (lastBets.length > 0) {
        setCurrentBets(lastBets);
    } else {
        alert("No hay jugadas anteriores para repetir.");
    }
  };

  const totalLotteriesSelected = Object.values(selectedLotteries).flat().length;
  const subtotal = currentBets.reduce((sum, bet) => sum + bet.amount, 0);
  const totalAmount = subtotal * totalLotteriesSelected;

  return (
    <div className="relative">
      {generatedTicket && <TicketModal ticket={generatedTicket} onClose={() => setGeneratedTicket(null)} />}
      
      {isBettingClosedForDay && (
        <div className="absolute inset-0 bg-gray-100 bg-opacity-95 flex flex-col justify-center items-center z-20 rounded-lg text-center p-4 border-2 border-dashed border-gray-300">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-gray-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M10 14l4 4m0-4l-4 4" />
            </svg>
            <h3 className="text-2xl font-bold text-gray-700">APUESTAS NO DISPONIBLES</h3>
            <p className="text-gray-500 mt-2">El sistema de apuestas se encuentra cerrado por hoy.</p>
        </div>
      )}
      
      <div className={`grid grid-cols-1 lg:grid-cols-3 gap-4 ${isBettingClosedForDay ? 'opacity-50 blur-sm' : ''}`}>
        {/* Columna Izquierda - Loterías */}
        <div className="lg:col-span-2 bg-white p-4 rounded-lg shadow-md border border-gray-200">
            <h2 className="text-xl font-bold mb-3 border-b pb-2 border-gray-300 text-blue-600">SELECCIÓN DE SORTEO/LOTERÍAS</h2>
            <div className="overflow-x-auto">
            <table className="w-full text-sm text-center border-collapse">
                <thead>
                <tr className="bg-gray-100">
                    <th className="p-1 border border-gray-300 sticky left-0 z-10 bg-gray-100">HORA</th>
                    {LOTTERIES.map(l => (
                    <th key={l.id} className="p-1 border border-gray-300">
                        <button onClick={() => handleSelectAllForLottery(l.id)} className="font-bold hover:bg-gray-200 p-2 rounded w-full" disabled={isBettingClosedForDay}>{l.id}</button>
                    </th>
                    ))}
                </tr>
                </thead>
                <tbody>
                {DRAW_TIMES.map(t => {
                    const [drawHours, drawMinutes] = t.time.split(':').map(Number);
                    const hasTimePassed = currentTime.getHours() > drawHours || (currentTime.getHours() === drawHours && currentTime.getMinutes() >= drawMinutes);
                    const isDisabled = isBettingClosedForDay || hasTimePassed;

                    return (
                    <tr key={t.time} className={hasTimePassed && !isBettingClosedForDay ? 'text-gray-400 line-through' : ''}>
                        <td className={`p-1 border border-gray-300 sticky left-0 ${isDisabled ? 'bg-gray-50' : 'bg-white'}`}>
                        <button 
                            onClick={() => handleSelectAllForTime(t.time)} 
                            className="font-bold hover:bg-gray-200 p-2 rounded w-full disabled:hover:bg-transparent disabled:cursor-not-allowed"
                            disabled={isDisabled}
                        >
                            {t.time}
                        </button>
                        </td>
                        {LOTTERIES.map(l => {
                          const isExcluded = lotteryExclusions[t.time]?.includes(l.id);
                          if (isExcluded) {
                              return <td key={`${t.time}-${l.id}`} className={`p-1 border border-gray-300 ${isDisabled ? 'bg-gray-50' : 'bg-gray-100'}`}></td>;
                          }
                          return (
                            <td key={`${t.time}-${l.id}`} className={`p-1 border border-gray-300 text-center ${isDisabled ? 'bg-gray-50' : ''}`}>
                                <button
                                className={`lottery-selector-btn ${selectedLotteries[t.time]?.includes(l.id) ? 'selected' : ''}`}
                                onClick={() => handleLotteryToggle(t.time, l.id)}
                                aria-pressed={selectedLotteries[t.time]?.includes(l.id) || false}
                                disabled={isDisabled}
                                >
                                -
                                </button>
                            </td>
                          );
                        })}
                    </tr>
                    );
                })}
                </tbody>
            </table>
            </div>
        </div>

        {/* Columna Derecha - Apuestas */}
        <fieldset disabled={isBettingClosedForDay} className="bg-white p-4 rounded-lg shadow-md flex flex-col border border-gray-200">
            <h2 className="text-xl font-bold mb-3 border-b pb-2 border-gray-300 text-blue-600">JUGADAS</h2>
            
            <div className="flex border rounded-md mb-4 bg-gray-100 border-gray-200 p-1">
                <button onClick={() => setBetType(BetType.QUINIELA)} className={`flex-1 py-2 rounded-md transition-colors ${betType === BetType.QUINIELA ? 'bg-blue-600 text-white' : 'hover:bg-gray-200'}`}>Quiniela</button>
                <button onClick={() => setBetType(BetType.REDOBLONA)} className={`flex-1 py-2 rounded-md transition-colors ${betType === BetType.REDOBLONA ? 'bg-blue-600 text-white' : 'hover:bg-gray-200'}`}>Redoblona</button>
            </div>
            
            <div className="space-y-3">
            <div>
                <label className="text-sm font-medium text-gray-500">Número (2-4 cifras)</label>
                <input type="text" readOnly value={number} onClick={() => setActiveInput('number')} className={`mt-1 w-full p-2 border rounded-md focus:outline-none terminal-input text-right text-lg ${activeInput === 'number' ? 'terminal-input-active' : ''}`}/>
            </div>
            <div>
                <label className="text-sm font-medium text-gray-500">Posición (ej: 1, 1-10)</label>
                <input type="text" readOnly value={position} onClick={() => setActiveInput('position')} className={`mt-1 w-full p-2 border rounded-md focus:outline-none terminal-input text-right text-lg ${activeInput === 'position' ? 'terminal-input-active' : ''}`}/>
            </div>
            <div>
                <label className="text-sm font-medium text-gray-500">Importe</label>
                <input type="text" readOnly value={amount} onClick={() => setActiveInput('amount')} className={`mt-1 w-full p-2 border rounded-md focus:outline-none terminal-input text-right text-lg ${activeInput === 'amount' ? 'terminal-input-active' : ''}`}/>
            </div>
            {betType === BetType.REDOBLONA && (
                <div className="flex items-center">
                <input type="checkbox" id="porAfuera" checked={isRedoblonaOutside} onChange={e => setIsRedoblonaOutside(e.target.checked)} className="h-4 w-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"/>
                <label htmlFor="porAfuera" className="ml-2 block text-sm text-gray-700">Por Afuera</label>
                </div>
            )}
            </div>
            
            <Keypad onKeyPress={handleKeypadPress} />

            <button onClick={handleAddBet} className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 transition font-semibold terminal-button">
            Agregar Apuesta
            </button>
            
            <div className="mt-4 border-t border-gray-300 pt-4 flex-grow flex flex-col">
            <h3 className="font-bold text-blue-600">APUESTAS PENDIENTES</h3>
            <div className="terminal-screen mt-2 flex-grow min-h-[100px] overflow-y-auto">
                {currentBets.length === 0 ? (
                <p className="text-gray-500 text-center pt-8">...ESPERANDO JUGADA...</p>
                ) : (
                <ul className="divide-y divide-gray-200">
                    {currentBets.map((bet) => (
                    <li key={bet.id} className="py-1 px-2 flex justify-between items-center text-sm">
                        <span>{bet.number} @ {bet.position}</span>
                        <span>${parseFloat(bet.amount.toString()).toFixed(2)}</span>
                        <button onClick={() => setCurrentBets(p => p.filter(b => b.id !== bet.id))} className="text-red-500 hover:text-red-400 font-bold">X</button>
                    </li>
                    ))}
                </ul>
                )}
            </div>
            </div>

            <div className="mt-4 text-sm space-y-1 text-gray-700">
                <div className="flex justify-between"><span>Subtotal Jugada:</span> <span className="font-semibold">${subtotal.toFixed(2)}</span></div>
                <div className="flex justify-between"><span>Loterías Seleccionadas:</span> <span className="font-semibold">x{totalLotteriesSelected}</span></div>
                <div className="flex justify-between text-lg font-bold border-t border-gray-300 pt-1 text-blue-600"><span>TOTAL:</span> <span>${totalAmount.toFixed(2)}</span></div>
            </div>
            
            <div className="mt-4 grid grid-cols-2 gap-2">
                <button onClick={handleRepeatLast} className="bg-gray-200 text-gray-800 py-2 rounded-md hover:bg-gray-300 transition font-semibold flex items-center justify-center gap-2 terminal-button">
                    <RepeatIcon /> Repetir
                </button>
                <button onClick={handleFinalize} className="col-span-1 bg-green-600 text-white py-2 rounded-md hover:bg-green-700 transition font-bold text-lg terminal-button">
                    FINALIZAR
                </button>
            </div>
        </fieldset>
      </div>
    </div>
  );
};

export default BettingPage;
