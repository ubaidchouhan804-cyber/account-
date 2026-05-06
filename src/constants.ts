import { TransactionCategory, AccountType } from './types';

export interface CategoryInfo {
  debitAccount: string;
  debitType: AccountType;
  creditAccount: string;
  creditType: AccountType;
}

export const CATEGORY_CONFIGS: Record<TransactionCategory, CategoryInfo> = {
  'Owner Investment': {
    debitAccount: 'Cash (Asset)',
    debitType: AccountType.ASSET,
    creditAccount: 'Owner Equity',
    creditType: AccountType.EQUITY,
  },
  'Bank Loan': {
    debitAccount: 'Cash (Asset)',
    debitType: AccountType.ASSET,
    creditAccount: 'Bank Loan (Liability)',
    creditType: AccountType.LIABILITY,
  },
  'Buy Asset (Cash)': {
    debitAccount: 'Equipment/Inventory (Asset)',
    debitType: AccountType.ASSET,
    creditAccount: 'Cash (Asset)',
    creditType: AccountType.ASSET,
  },
  'Buy Asset (Credit)': {
    debitAccount: 'Equipment/Inventory (Asset)',
    debitType: AccountType.ASSET,
    creditAccount: 'Accounts Payable (Liability)',
    creditType: AccountType.LIABILITY,
  },
  'Make a Sale / Revenue': {
    debitAccount: 'Cash (Asset)',
    debitType: AccountType.ASSET,
    creditAccount: 'Revenue (Equity)',
    creditType: AccountType.EQUITY,
  },
  'Pay Expense': {
    debitAccount: 'Expense (Equity)',
    debitType: AccountType.EQUITY,
    creditAccount: 'Cash (Asset)',
    creditType: AccountType.ASSET,
  },
};
