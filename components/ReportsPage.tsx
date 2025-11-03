import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { formatCurrency, formatDateShort, formatTime, formatTicketNumber, formatBetNumber } from '../utils/formatters';
import PrintIcon from './icons/PrintIcon';
import TrashIcon from './icons/TrashIcon';
import TicketModal from './TicketModal';
import { Ticket, Bet, WinningNumber } from '../types';

type ReportView = 'movements' | 'winnings';

interface WinningTicketInfo {
    ticket: Ticket;
    totalWinnings: number;
    winningBets: { bet: Bet, amount: number }[];
}


const ReportsPage: React.FC = () => {
    const { tickets, voidTicket, winningNumbers, lastProcessedDates, clearLastProcessedDates, markTicketAsPaid } = useAppContext();
    const [view, setView] = useState<ReportView>('movements');
    const [filterDate, setFilterDate] = useState(new Date().toISOString().split('T')[0]);
    const [ticketToReplay, setTicketToReplay] = useState<Ticket | null>(null);
    
    useEffect(() => {
        if (lastProcessedDates && lastProcessedDates.length > 0) {
            const mostRecentDate = lastProcessedDates[0]; // Already sorted in context
            setFilterDate(mostRecentDate);
            setView('winnings');
            clearLastProcessedDates(); // Consume the state
        }
    }, [lastProcessedDates, clearLastProcessedDates]);


    const handleVoidTicket = (ticketId: number) => {
        if (window.confirm(`¿Está seguro de que desea anular el ticket N° ${formatTicketNumber(ticketId)}? Esta acción no se puede deshacer.`)) {
            voidTicket(ticketId);
        }
    };

    const filteredTickets = useMemo(() => {
        return tickets
            .filter(ticket => formatDateShort(ticket.createdAt).split('/').reverse().join('-') === filterDate)
            .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    }, [tickets, filterDate]);

    const totalRecaudado = useMemo(() => {
        return filteredTickets.reduce((sum, ticket) => sum + (ticket.isVoid ? 0 : ticket.totalAmount), 0);
    }, [filteredTickets]);

    const calculateWinningsForBet = useCallback((bet: Bet, selectedLotteries: Record<string, string[]>, allWinningNumbers: WinningNumber[], betDateStr: string): number => {
        let winnings = 0;

        Object.entries(selectedLotteries).forEach(([drawTime, lotteryIds]) => {
            lotteryIds.forEach(lotteryId => {
                const winningEntry = allWinningNumbers.find(wn =>
                    wn.date === betDateStr &&
                    wn.lotteryId === lotteryId &&
                    wn.drawTime === drawTime &&
                    (bet.number.endsWith(wn.number.slice(-bet.number.length))) &&
                    (bet.position.includes('-') ? (
                        parseInt(wn.position.toString()) >= parseInt(bet.position.split('-')[0]) &&
                        parseInt(wn.position.toString()) <= parseInt(bet.position.split('-')[1])
                    ) : wn.position === parseInt(bet.position))
                );

                if (winningEntry) {
                    if (bet.number.length === 2) winnings += bet.amount * 7;
                    if (bet.number.length === 3) winnings += bet.amount * 60;
                    if (bet.number.length === 4) winnings += bet.amount * 350;
                }
            });
        });
        return winnings;
    }, []);

    const winningTicketsInfo = useMemo((): WinningTicketInfo[] => {
        const ticketMap = new Map<number, WinningTicketInfo>();
        const validTickets = filteredTickets.filter(ticket => !ticket.isVoid);
        const betDate = filterDate;

        validTickets.forEach(ticket => {
            let totalTicketWinnings = 0;
            const winningBetsForTicket: { bet: Bet, amount: number }[] = [];

            ticket.bets.forEach(bet => {
                const winnings = calculateWinningsForBet(bet, ticket.selectedLotteries, winningNumbers, betDate);
                if (winnings > 0) {
                    totalTicketWinnings += winnings;
                    winningBetsForTicket.push({ bet, amount: winnings });
                }
            });

            if (totalTicketWinnings > 0) {
                ticketMap.set(ticket.id, {
                    ticket: ticket,
                    totalWinnings: totalTicketWinnings,
                    winningBets: winningBetsForTicket
                });
            }
        });

        return Array.from(ticketMap.values()).sort((a,b) => b.ticket.createdAt.getTime() - a.ticket.createdAt.getTime());
    }, [filteredTickets, winningNumbers, calculateWinningsForBet, filterDate]);

    const totalAciertos = useMemo(() => {
        return winningTicketsInfo.reduce((sum, info) => sum + info.totalWinnings, 0);
    }, [winningTicketsInfo]);


    const MovementsReport: React.FC = () => (
        <div>
            <div className="mb-4 text-center bg-gray-100 p-4 rounded-lg">
                <p className="text-gray-500">Total Recaudado para el {formatDateShort(new Date(filterDate.replace(/-/g, '/')))}</p>
                <p className="text-3xl font-bold text-green-600">{formatCurrency(totalRecaudado)}</p>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                    <thead className="bg-gray-200 text-gray-600">
                        <tr>
                            <th className="p-2">Hora</th>
                            <th className="p-2">Ticket</th>
                            <th className="p-2">Apu</th>
                            <th className="p-2">Lot</th>
                            <th className="p-2">Pago</th>
                            <th className="p-2 text-right">Importe</th>
                            <th className="p-2 text-center">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {filteredTickets.map(ticket => (
                            <tr key={ticket.id} className={`${ticket.isVoid ? 'bg-red-100 bg-opacity-50 text-gray-400 line-through' : ''}`}>
                                <td className="p-2">{formatTime(ticket.createdAt)}</td>
                                <td className="p-2">{formatTicketNumber(ticket.id)}</td>
                                <td className="p-2">{ticket.bets.length}</td>
                                <td className="p-2">{Object.values(ticket.selectedLotteries).flat().length}</td>
                                <td className="p-2">{ticket.isPaid ? 'Si' : 'No'}</td>
                                <td className="p-2 text-right">{formatCurrency(ticket.totalAmount)}</td>
                                <td className="p-2">
                                    <div className="flex justify-center items-center gap-2">
                                        <button onClick={() => setTicketToReplay(ticket)} className="text-blue-500 hover:text-blue-600 disabled:text-gray-400" disabled={ticket.isVoid}><PrintIcon /></button>
                                        <button onClick={() => handleVoidTicket(ticket.id)} className="text-red-500 hover:text-red-600 disabled:text-gray-400" disabled={ticket.isVoid}><TrashIcon /></button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                 {filteredTickets.length === 0 && <p className="text-center p-4 bg-white">No se encontraron tickets para la fecha seleccionada.</p>}
            </div>
        </div>
    );
    
    const WinningsReport: React.FC = () => (
        <div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4 text-center">
                <div className="bg-blue-100 p-3 rounded-md border border-blue-300">
                    <p className="text-gray-500">Recaudado Jugadas</p>
                    <p className="text-2xl font-bold text-blue-600">{formatCurrency(totalRecaudado)}</p>
                </div>
                 <div className="bg-green-100 p-3 rounded-md border border-green-300">
                    <p className="text-gray-500">Aciertos Jugadas</p>
                    <p className="text-2xl font-bold text-green-500">{formatCurrency(totalAciertos)}</p>
                </div>
            </div>
             <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                    <thead className="bg-gray-200 text-gray-600">
                        <tr>
                            <th className="p-2">Estado</th>
                            <th className="p-2">Ticket</th>
                            <th className="p-2">Hora</th>
                            <th className="p-2 text-right">Total a Pagar</th>
                            <th className="p-2">Detalle Aciertos</th>
                            <th className="p-2 text-center">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                       {winningTicketsInfo.map(({ ticket, totalWinnings, winningBets }) => (
                           <tr key={ticket.id} className={ticket.isPaid ? 'bg-green-100 bg-opacity-50' : ''}>
                                <td className="p-2 text-center">
                                    {ticket.isPaid ? 
                                        <span className="px-2 py-1 text-xs font-semibold text-green-800 bg-green-200 rounded-full">PAGADO</span> : 
                                        <span className="px-2 py-1 text-xs font-semibold text-yellow-800 bg-yellow-200 rounded-full">PENDIENTE</span>
                                    }
                                </td>
                                <td className="p-2">{formatTicketNumber(ticket.id)}</td>
                                <td className="p-2">{formatTime(ticket.createdAt)}</td>
                                <td className="p-2 text-right font-bold text-green-600">{formatCurrency(totalWinnings)}</td>
                                <td className="p-2">
                                    <ul className="text-xs space-y-0.5">
                                        {winningBets.map(({ bet, amount }, index) => (
                                            <li key={index} className="flex justify-between gap-2">
                                            <span>{formatBetNumber(bet.number)} <span className="text-gray-500">en pos.</span> {bet.position}</span>
                                            <span className="font-medium">{formatCurrency(amount)}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </td>
                                <td className="p-2">
                                    <div className="flex justify-center items-center gap-2">
                                        <button onClick={() => setTicketToReplay(ticket)} className="text-blue-500 hover:text-blue-600 p-1 rounded-full hover:bg-blue-100" title="Reimprimir Ticket"><PrintIcon /></button>
                                        {!ticket.isPaid && (
                                            <button onClick={() => markTicketAsPaid(ticket.id)} className="text-green-500 hover:text-green-600 p-1 rounded-full hover:bg-green-100" title="Marcar como Pagado">
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                                </svg>
                                            </button>
                                        )}
                                    </div>
                                </td>
                           </tr>
                       ))}
                    </tbody>
                </table>
                 {winningTicketsInfo.length === 0 && <p className="text-center p-4 bg-white">No se encontraron aciertos para la fecha seleccionada.</p>}
            </div>
        </div>
    );

    return (
        <div className="bg-white p-4 rounded-lg shadow-md border border-gray-200">
            {ticketToReplay && <TicketModal ticket={ticketToReplay} onClose={() => setTicketToReplay(null)} />}
            <div className="flex flex-col sm:flex-row justify-between items-center mb-4 border-b border-gray-300 pb-4 gap-4">
                <h2 className="text-xl font-bold text-blue-600">REPORTES</h2>
                <div className="flex items-center gap-4">
                    <label htmlFor="filterDate" className="font-medium">Buscar por Fecha:</label>
                    <input 
                        type="date" 
                        id="filterDate" 
                        value={filterDate} 
                        onChange={e => setFilterDate(e.target.value)}
                        className="p-2 border rounded-md terminal-input"
                    />
                </div>
            </div>

            <div className="flex border rounded-md mb-4 bg-gray-100 border-gray-200 p-1">
                <button onClick={() => setView('movements')} className={`flex-1 py-2 rounded-md transition-colors ${view === 'movements' ? 'bg-blue-600 text-white' : 'hover:bg-gray-200'}`}>Movimientos/Ventas</button>
                <button onClick={() => setView('winnings')} className={`flex-1 py-2 rounded-md transition-colors ${view === 'winnings' ? 'bg-blue-600 text-white' : 'hover:bg-gray-200'}`}>Aciertos y Pagos</button>
            </div>
            
            {view === 'movements' ? <MovementsReport /> : <WinningsReport />}
        </div>
    );
};

export default ReportsPage;
