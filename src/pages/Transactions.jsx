import { useState, useEffect } from "react";
import { storage } from "@/lib/storage";
import { Plus, Pencil, Trash2, Filter, TrendingUp, TrendingDown, Wallet, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import TransactionForm from "@/components/TransactionForm";
import { cn } from "@/lib/utils";

const categories = ["Todas","Salário","Freelance","Investimentos","Alimentação","Transporte","Moradia","Saúde","Educação","Lazer","Compras","Contas","Outros"];

const fmt = (v) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v);

export default function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [deleteTransaction, setDeleteTransaction] = useState(null);
  const [filterType, setFilterType] = useState("all");
  const [filterCategory, setFilterCategory] = useState("todas");
  const [filterDateStart, setFilterDateStart] = useState("");
  const [filterDateEnd, setFilterDateEnd] = useState("");

  useEffect(() => { loadTransactions(); }, []);

  const loadTransactions = async () => {
    const data = await storage.entities.Transaction.list("-date");
    setTransactions(data);
    setLoading(false);
  };

  const handleDelete = async () => {
    if (deleteTransaction) {
      await storage.entities.Transaction.delete(deleteTransaction.id);
      setDeleteTransaction(null);
      loadTransactions();
    }
  };

  const handleEdit = (t) => { setEditingTransaction(t); setFormOpen(true); };
  const handleFormClose = () => { setFormOpen(false); setEditingTransaction(null); };

  const filtered = transactions.filter((t) => {
    if (filterType !== "all" && t.type !== filterType) return false;
    if (filterCategory !== "todas" && t.category !== filterCategory.toLowerCase()) return false;
    if (filterDateStart && t.date < filterDateStart) return false;
    if (filterDateEnd && t.date > filterDateEnd) return false;
    return true;
  });

  const totalIncome = filtered.filter(t => t.type === "entrada").reduce((a, t) => a + t.amount, 0);
  const totalExpense = filtered.filter(t => t.type === "saida").reduce((a, t) => a + t.amount, 0);
  const balance = totalIncome - totalExpense;
  const hasFilters = filterType !== "all" || filterCategory !== "todas" || filterDateStart || filterDateEnd;

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-500 rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Transações</h1>
          <p className="text-slate-400 mt-1 text-sm">Controle suas entradas e saídas financeiras</p>
        </div>
        <Button onClick={() => setFormOpen(true)} className="gap-2 bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-600 hover:to-violet-700 border-0 shadow-md shadow-indigo-500/20 transition-all hover:shadow-lg hover:shadow-indigo-500/25 w-full sm:w-auto">
          <Plus className="w-4 h-4" /> Nova Transação
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">Entradas</p>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-emerald-500" />
            </div>
          </div>
          <p className="text-xl font-bold text-slate-900 dark:text-white">{fmt(totalIncome)}</p>
          <p className="text-xs text-emerald-500 mt-1">{filtered.filter(t => t.type === "entrada").length} registros</p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">Saídas</p>
            <div className="w-8 h-8 rounded-lg bg-red-50 dark:bg-red-500/10 flex items-center justify-center">
              <TrendingDown className="w-4 h-4 text-red-500" />
            </div>
          </div>
          <p className="text-xl font-bold text-slate-900 dark:text-white">{fmt(totalExpense)}</p>
          <p className="text-xs text-red-500 mt-1">{filtered.filter(t => t.type === "saida").length} registros</p>
        </div>
        <div className={cn("rounded-2xl p-5 shadow-sm border", balance >= 0 ? "bg-gradient-to-br from-indigo-500 to-violet-600 border-transparent" : "bg-white dark:bg-slate-800 border-slate-100 dark:border-slate-700")}>
          <div className="flex items-center justify-between mb-2">
            <p className={cn("text-xs font-medium uppercase tracking-wider", balance >= 0 ? "text-indigo-200" : "text-slate-400")}>Saldo</p>
            <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center", balance >= 0 ? "bg-white/20" : "bg-indigo-50 dark:bg-indigo-500/10")}>
              <Wallet className={cn("w-4 h-4", balance >= 0 ? "text-white" : "text-indigo-500")} />
            </div>
          </div>
          <p className={cn("text-xl font-bold", balance >= 0 ? "text-white" : "text-slate-900 dark:text-white")}>{fmt(balance)}</p>
          <p className={cn("text-xs mt-1", balance >= 0 ? "text-indigo-200" : "text-slate-400")}>{filtered.length} transações</p>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 p-4 shadow-sm">
        <div className="flex flex-wrap gap-3 items-end">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400 flex-shrink-0" />
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-32 h-9 text-sm border-slate-200 dark:border-slate-600 rounded-xl"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                <SelectItem value="entrada">Entradas</SelectItem>
                <SelectItem value="saida">Saídas</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Select value={filterCategory} onValueChange={setFilterCategory}>
            <SelectTrigger className="w-36 h-9 text-sm border-slate-200 dark:border-slate-600 rounded-xl"><SelectValue /></SelectTrigger>
            <SelectContent>
              {categories.map(cat => <SelectItem key={cat} value={cat.toLowerCase()}>{cat}</SelectItem>)}
            </SelectContent>
          </Select>
          <div className="flex gap-2 items-center flex-wrap">
            <Input type="date" value={filterDateStart} onChange={e => setFilterDateStart(e.target.value)} className="w-36 h-9 text-sm border-slate-200 dark:border-slate-600 rounded-xl" />
            <span className="text-slate-300 text-sm">→</span>
            <Input type="date" value={filterDateEnd} onChange={e => setFilterDateEnd(e.target.value)} className="w-36 h-9 text-sm border-slate-200 dark:border-slate-600 rounded-xl" />
          </div>
          {hasFilters && (
            <button onClick={() => { setFilterType("all"); setFilterCategory("todas"); setFilterDateStart(""); setFilterDateEnd(""); }} className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-600 transition-colors px-3 py-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700">
              <X className="w-3.5 h-3.5" /> Limpar
            </button>
          )}
        </div>
      </div>

      {/* Transactions List */}
      <div className="space-y-2">
        {filtered.length === 0 ? (
          <div className="rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 p-12 text-center shadow-sm">
            <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center mx-auto mb-3">
              <Wallet className="w-6 h-6 text-slate-300" />
            </div>
            <p className="text-slate-500 font-medium">Nenhuma transação encontrada</p>
            <p className="text-slate-400 text-sm mt-1">Tente ajustar os filtros ou adicione uma nova transação</p>
          </div>
        ) : (
          filtered.map((t) => (
            <div key={t.id} className="group rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 p-4 shadow-sm hover:shadow-md hover:border-slate-200 dark:hover:border-slate-600 transition-all duration-200">
              <div className="flex items-center gap-3 sm:gap-4">
                <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0", t.type === "entrada" ? "bg-emerald-50 dark:bg-emerald-500/10" : "bg-red-50 dark:bg-red-500/10")}>
                  {t.type === "entrada" ? <TrendingUp className="w-5 h-5 text-emerald-500" /> : <TrendingDown className="w-5 h-5 text-red-500" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-slate-800 dark:text-white capitalize text-sm">{t.category}</p>
                    <span className={cn("text-[10px] px-2 py-0.5 rounded-full font-semibold", t.type === "entrada" ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10" : "bg-red-50 text-red-500 dark:bg-red-500/10")}>
                      {t.type === "entrada" ? "Entrada" : "Saída"}
                    </span>
                  </div>
                  {t.description && <p className="text-xs text-slate-400 truncate mt-0.5">{t.description}</p>}
                  <p className="text-xs text-slate-400 mt-0.5">{new Date(t.date + "T12:00:00").toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" })}</p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <p className={cn("font-bold text-sm sm:text-base", t.type === "entrada" ? "text-emerald-500" : "text-red-500")}>
                    {t.type === "entrada" ? "+" : "-"}{fmt(t.amount)}
                  </p>
                  <div className="flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => handleEdit(t)} className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 transition-all">
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => setDeleteTransaction(t)} className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-all">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <TransactionForm open={formOpen} onClose={handleFormClose} transaction={editingTransaction} onSave={loadTransactions} />

      <AlertDialog open={!!deleteTransaction} onOpenChange={() => setDeleteTransaction(null)}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir transação?</AlertDialogTitle>
            <AlertDialogDescription>Esta ação não pode ser desfeita.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl">Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="rounded-xl bg-red-500 hover:bg-red-600">Excluir</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}