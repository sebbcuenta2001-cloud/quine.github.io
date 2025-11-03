
export const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
  }).format(amount);
};

export const formatFullDate = (date: Date) => {
  return new Intl.DateTimeFormat('es-AR', {
    dateStyle: 'full',
  }).format(date);
};

export const formatDateShort = (date: Date) => {
  return new Intl.DateTimeFormat('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  }).format(date);
};

export const formatTime = (date: Date) => {
  return date.toLocaleTimeString('es-AR', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
};

export const formatTicketNumber = (id: number) => {
    return id.toString().padStart(4, '0');
}

export const formatBetNumber = (number: string) => {
    if (number.length === 3) return `*${number}`;
    if (number.length === 2) return `**${number}`;
    return number;
}