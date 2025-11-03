
export interface Lottery {
  id: string;
  name: string;
}

export interface DrawTime {
  time: string;
}

export enum BetType {
  QUINIELA = 'Quiniela',
  REDOBLONA = 'Redoblona',
}

export interface Bet {
  id: string;
  type: BetType;
  number: string;
  position: string;
  amount: number;
  isRedoblonaOutside?: boolean;
}

export interface Ticket {
  id: number;
  vendorId: string;
  createdAt: Date;
  bets: Bet[];
  selectedLotteries: Record<string, string[]>; 
  totalAmount: number;
  isVoid: boolean;
  isPaid: boolean;
  winnings: number;
}

export interface WinningNumber {
  lotteryId: string;
  drawTime: string;
  date: string; // YYYY-MM-DD
  position: number;
  number: string;
}