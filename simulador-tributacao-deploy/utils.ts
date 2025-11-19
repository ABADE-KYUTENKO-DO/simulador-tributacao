export const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
};

export const parseCurrency = (value: string): number => {
  const numericValue = value.replace(/[^0-9,]/g, '').replace(',', '.');
  return parseFloat(numericValue) || 0;
};

export const formatPercent = (value: number): string => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'percent',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
};

// Function to generate a simple ID
export const generateId = (): string => {
  return Math.random().toString(36).substr(2, 9);
};
