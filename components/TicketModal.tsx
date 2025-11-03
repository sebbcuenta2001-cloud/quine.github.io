
import React from 'react';
import { Ticket } from '../types';
import { formatDateShort, formatTime, formatCurrency, formatTicketNumber, formatBetNumber } from '../utils/formatters';

interface TicketModalProps {
  ticket: Ticket;
  onClose: () => void;
}

const TicketModal: React.FC<TicketModalProps> = ({ ticket, onClose }) => {
    
  const handlePrint = () => {
    window.print();
  };

  const uniqueLotteries = [...new Set(Object.values(ticket.selectedLotteries).flat())].join(', ');
  const drawTimes = Object.keys(ticket.selectedLotteries).join(', ');

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 print:bg-transparent print:items-start print:p-0">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-sm p-4 print:shadow-none print:rounded-none print:p-0 border border-gray-200">
        <div id="printable-ticket" className="text-xs bg-white p-2 text-black">
            <div className="text-center border-b border-dashed border-black pb-2 mb-2">
                <h2 className="font-bold text-sm">QUINIELA</h2>
                <p>Ticket: {formatTicketNumber(ticket.id)}</p>
                <p>Fecha: {formatDateShort(ticket.createdAt)} {formatTime(ticket.createdAt)}</p>
            </div>
            <div className="mb-2">
                <p><span className="font-bold">Loterías:</span> {uniqueLotteries}</p>
                <p><span className="font-bold">Horarios:</span> {drawTimes}</p>
            </div>
            <table className="w-full border-collapse">
                <thead>
                    <tr className="border-t border-b border-dashed border-black">
                        <th className="text-left p-1">Num</th>
                        <th className="text-left p-1">Pos</th>
                        <th className="text-right p-1">Importe</th>
                    </tr>
                </thead>
                <tbody>
                    {ticket.bets.map(bet => (
                        <tr key={bet.id}>
                            <td className="p-1">{formatBetNumber(bet.number)}</td>
                            <td className="p-1">{bet.position}</td>
                            <td className="text-right p-1">{bet.amount.toFixed(2)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
            <div className="border-t border-dashed border-black mt-2 pt-2 text-right">
                <p className="font-bold text-sm">TOTAL: {formatCurrency(ticket.totalAmount)}</p>
            </div>
             <div className="text-center mt-2 pt-2 border-t border-dashed border-black">
                <p>SUERTE!</p>
            </div>
        </div>

        <div className="mt-4 flex justify-end gap-2 print:hidden">
            <button onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 terminal-button">Cerrar</button>
            <button onClick={handlePrint} className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 terminal-button">Imprimir</button>
        </div>
      </div>
    </div>
  );
};

export default TicketModal;