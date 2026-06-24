'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { ProtectedRoute } from '@/components/routes/ProtectedRoute';
import { AppLayout } from '@/components/layout/AppLayout';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import type { Category, Expense } from '@/types';

export default function EditExpensePage() {
  const { user } = useAuth();
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const [categories, setCategories] = useState<Category[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ amount: '', description: '', merchant: '', category_id: '', date: '', is_recurring: false });

  useEffect(() => {
    if (!user) return;
    Promise.all([
      supabase.from('categories').select('*').eq('user_id', user.id).eq('type', 'expense'),
      supabase.from('expenses').select('*, category:categories(*)').eq('id', id).single(),
    ]).then(([catRes, expRes]) => {
      setCategories((catRes.data as Category[]) || []);
      if (expRes.data) {
        const exp = expRes.data as Expense;
        setForm({ amount: String(exp.amount), description: exp.description || '', merchant: exp.merchant || '', category_id: exp.category_id || '', date: exp.date, is_recurring: exp.is_recurring });
      }
      setLoading(false);
    });
  }, [user, id]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const { error } = await supabase.from('expenses').update({
      amount: Number(form.amount), description: form.description || null, merchant: form.merchant || null,
      category_id: form.category_id || null, date: form.date, is_recurring: form.is_recurring,
    }).eq('id', id);
    setSubmitting(false);
    if (error) { toast.error(error.message); return; }
    toast.success('Expense updated');
    router.push('/expenses');
  };

  if (loading) return <ProtectedRoute><AppLayout><div className="animate-pulse space-y-4"><div className="h-8 w-48 bg-muted rounded" /><div className="h-96 bg-muted rounded-lg" /></div></AppLayout></ProtectedRoute>;

  return (
    <ProtectedRoute>
      <AppLayout>
        <div className="max-w-2xl">
          <Button variant="ghost" size="sm" asChild className="mb-4 gap-2"><Link href="/expenses"><ArrowLeft className="h-4 w-4" />Back</Link></Button>
          <PageHeader title="Edit Expense" description="Update expense details" />
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2"><Label htmlFor="amount">Amount</Label><Input id="amount" type="number" step="0.01" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required /></div>
              <div className="space-y-2"><Label htmlFor="date">Date</Label><Input id="date" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required /></div>
            </div>
            <div className="space-y-2"><Label htmlFor="merchant">Merchant</Label><Input id="merchant" value={form.merchant} onChange={(e) => setForm({ ...form, merchant: e.target.value })} /></div>
            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <Select value={form.category_id} onValueChange={(v) => setForm({ ...form, category_id: v })}>
                <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                <SelectContent>{categories.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-2"><Label htmlFor="description">Description</Label><Textarea id="description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
            <div className="flex items-center gap-3"><Switch id="recurring" checked={form.is_recurring} onCheckedChange={(c) => setForm({ ...form, is_recurring: c })} /><Label htmlFor="recurring">Recurring expense</Label></div>
            <div className="flex gap-2"><Button type="submit" disabled={submitting}>{submitting ? 'Saving...' : 'Update expense'}</Button><Button type="button" variant="outline" asChild><Link href="/expenses">Cancel</Link></Button></div>
          </form>
        </div>
      </AppLayout>
    </ProtectedRoute>
  );
}
