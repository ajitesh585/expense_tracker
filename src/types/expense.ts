export interface Expense {
  id: string;
  title: string;
  category: string;
  amount: number;
  date: string;
}

export type Category = 'food' | 'entertainment' | 'academics' | 'transport' | 'rent' | 'miscellaneous' | string;

export interface CategoryBudget {
  category: string;
  limit: number;
}
