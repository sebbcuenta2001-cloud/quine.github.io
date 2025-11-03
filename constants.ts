import { Lottery, DrawTime, WinningNumber } from './types';

export const VENDOR_ID = "7599";

export const LOTTERIES: Lottery[] = [
  { id: 'NAC', name: 'Nacional' },
  { id: 'PRO', name: 'Provincia' },
  { id: 'CHA', name: 'Chaco' },
  { id: 'NQN', name: 'Neuquén' },
  { id: 'RIO', name: 'Río Negro' },
  { id: 'SAN', name: 'Santiago' },
  { id: 'JUJ', name: 'Jujuy' },
  { id: 'FOR', name: 'Formosa' },
  { id: 'MZA', name: 'Mendoza' },
  { id: 'CTE', name: 'Corrientes' },
  { id: 'SFE', name: 'Santa Fe' },
  { id: 'COR', name: 'Córdoba' },
  { id: 'MIS', name: 'Misiones' },
  { id: 'TUC', name: 'Tucumán' },
  { id: 'SAL', name: 'Salta' },
  { id: 'ORO', name: 'Oro' },
];

export const DRAW_TIMES: DrawTime[] = [
    { time: '10:15' },
    { time: '10:30' },
    { time: '11:30' },
    { time: '12:00' },
    { time: '12:15' },
    { time: '14:00' },
    { time: '14:30' },
    { time: '15:00' },
    { time: '17:30' },
    { time: '18:00' },
    { time: '19:30' },
    { time: '19:45' },
    { time: '21:00' },
    { time: '21:15' },
    { time: '22:00' }
];
