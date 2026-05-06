export interface Category {
  id: string
  name: string
  icon: string
  type: 'expense' | 'income'
  color: string
}

export interface Record {
  id: string
  amount: number
  category: Category
  type: 'expense' | 'income'
  note: string
  date: string
  time: string
}

export interface MonthlyStats {
  month: string
  totalExpense: number
  totalIncome: number
  expenseByCategory: Record<string, number>
  incomeByCategory: Record<string, number>
}