export interface IncomeData {
  taxable: number;
  rural: number;
  exclusive: number;
  exempt: number;
  other: number;
}

export interface DeductionsData {
  irpfAdjustment: number;
  exclusiveSource: number;
  offshore14754: number;
  definitive: number;
  art6aWithholding: number;
}

export enum SectorType {
  GENERAL = 'GENERAL', // 34%
  FINANCIAL_1 = 'FINANCIAL_1', // 40%
  FINANCIAL_2 = 'FINANCIAL_2', // 45%
}

export interface PJData {
  id: string;
  name: string;
  sector: SectorType;
  accountingProfit: number;
  taxesPaid: number; // IRPJ + CSLL
  dividendsReceived: number;
}

export interface CalculationResult {
  totalIncome: number;
  minTaxRate: number; // 0 to 0.10
  grossMinTax: number;
  totalReductor16B: number;
  netMinTaxPart1: number;
  finalMinTax: number;
  refundableBalance: number;
}