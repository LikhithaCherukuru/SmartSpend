import { supabase } from '@/lib/supabase';
import type { Income, Expense, Budget, Goal, Bill, Category, DashboardStats } from '@/types';

export async function fetchDashboardData(userId: string) {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString();

  const [incomeRes, expenseRes, budgetsRes, goalsRes, billsRes, categoriesRes] = await Promise.all([
    supabase.from('income').select('*, category:categories(*)').eq('user_id', userId).gte('date', startOfMonth).lte('date', endOfMonth),
    supabase.from('expenses').select('*, category:categories(*)').eq('user_id', userId).gte('date', startOfMonth).lte('date', endOfMonth),
    supabase.from('budgets').select('*, category:categories(*)').eq('user_id', userId),
    supabase.from('goals').select('*').eq('user_id', userId).eq('status', 'active'),
    supabase.from('bills').select('*').eq('user_id', userId).eq('is_paid', false).gte('due_date', now.toISOString()),
    supabase.from('categories').select('*').eq('user_id', userId).eq('type', 'expense'),
  ]);

  const income = (incomeRes.data as Income[]) || [];
  const expenses = (expenseRes.data as Expense[]) || [];
  const budgets = (budgetsRes.data as Budget[]) || [];
  const goals = (goalsRes.data as Goal[]) || [];
  const bills = (billsRes.data as Bill[]) || [];
  const categories = (categoriesRes.data as Category[]) || [];

  const totalIncome = income.reduce((sum, i) => sum + Number(i.amount), 0);
  const totalExpense = expenses.reduce((sum, e) => sum + Number(e.amount), 0);
  const balance = totalIncome - totalExpense;
  const monthlySavings = balance;
  const budgetLimit = budgets.reduce((sum, b) => sum + Number(b.limit_amount), 0);
  const budgetUsage = budgetLimit > 0 ? Math.min((totalExpense / budgetLimit) * 100, 100) : 0;

  const stats: DashboardStats = {
    totalIncome,
    totalExpense,
    balance,
    monthlySavings,
    budgetUsage,
    budgetLimit,
    activeGoals: goals.length,
    upcomingBills: bills.length,
  };

  const expenseByCategory = categories
    .map((cat) => ({
      name: cat.name,
      value: expenses.filter((e) => e.category_id === cat.id).reduce((sum, e) => sum + Number(e.amount), 0),
      color: cat.color,
    }))
    .filter((c) => c.value > 0);

  return { stats, income, expenses, budgets, goals, bills, categories, expenseByCategory };
}

export async function fetchMonthlyTrend(userId: string) {
  const months: { month: string; income: number; expense: number }[] = [];
  const now = new Date();

  for (let i = 5; i >= 0; i--) {
    const start = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 0);
    const monthName = start.toLocaleString('en-US', { month: 'short' });

    const [incRes, expRes] = await Promise.all([
      supabase.from('income').select('amount').eq('user_id', userId).gte('date', start.toISOString()).lte('date', end.toISOString()),
      supabase.from('expenses').select('amount').eq('user_id', userId).gte('date', start.toISOString()).lte('date', end.toISOString()),
    ]);

    months.push({
      month: monthName,
      income: (incRes.data || []).reduce((s, r) => s + Number(r.amount), 0),
      expense: (expRes.data || []).reduce((s, r) => s + Number(r.amount), 0),
    });
  }

  return months;
}
