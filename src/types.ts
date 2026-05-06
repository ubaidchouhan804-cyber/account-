export enum AccountType {
  ASSET = 'Asset',
  LIABILITY = 'Liability',
  EQUITY = 'Equity',
}

export type TransactionCategory =
  | 'Owner Investment'
  | 'Bank Loan'
  | 'Buy Asset (Cash)'
  | 'Buy Asset (Credit)'
  | 'Make a Sale / Revenue'
  | 'Pay Expense';

export interface Transaction {
  id: string;
  timestamp: number;
  category: TransactionCategory;
  description: string;
  amount: number;
  debitAccount: string;
  debitAmount: number;
  creditAccount: string;
  creditAmount: number;
}

export interface AccountingState {
  assets: number;
  liabilities: number;
  equity: number;
  transactions: Transaction[];
}
