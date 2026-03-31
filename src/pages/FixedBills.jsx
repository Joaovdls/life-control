import { useState, useEffect } from "react";
import { storage } from "@/lib/storage";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Plus, Pencil, Trash2, ReceiptText, Calendar } from "lucide-react";
import { cn } from "@/lib/utils";
import FixedBillForm from "@/components/FixedBillForm";

const fmt = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const categoryConfig = {
  moradia: { color: "bg-blue-50 text-blue-600 dark:bg-blue-500/10", dot: "bg-blue-400" },
  transporte: { color: "bg-orange-50 text-orange-600 dark:bg-orange-500/10", dot: "bg-orange-400" },
  saúde: { color: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10", dot: "bg-emerald-400" },
  educação: { color: "bg-violet-50 text-violet-600 dark:bg-violet-500/10", dot: "bg-violet-400" },
  lazer: { color: "bg-pink-50 text-pink-600 dark:bg-pink-500/10", dot: "bg-pink-400" },
  contas: { color: "bg-amber-50 text-amber-600 dark:bg-amber-500/10", dot: "bg-amber-400" },
  alimentação: { color: "bg-teal-50 text-teal-600 dark:bg-teal-500/10", dot: "bg-teal-400" },
  outros: { color: "bg-slate-100 text-slate-500", dot: "bg-slate-300" },
};

export default function FixedBills() {
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editBill, setEditBill] = useState(null);
  const [deleteBill, setDeleteBill] = useState(null);

  useEffect(() => { loadBills(); }, []);

  const loadBills = async () => {
    const data = await storage.entities.FixedBill.list("due_day");
    setBills(data);
    setLoading(false);
  };

  const handleDelete = async () => {
    if (deleteBill) {
      await storage.entities.FixedBill.delete(deleteBill.id);
      setDeleteBill(null);
      loadBills();
    }
  };

  const totalActive = bills.filter(b => b.active).reduce((s, b) => s + b.amount, 0);
  const activeBills = bills.filter(b => b.active);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-500 rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Contas Fixas</h1>
          <p className="text-slate-400 mt-1 text-sm">Despesas recorrentes mensais</p>
        </div>
        <Button onClick={() => { setEditBill(null); setShowForm(true); }} className="gap-2 bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-600 hover:to-violet-700 border-0 shadow-md shadow-indigo-500/20 w-full sm:w-auto">
          <Plus className="w-4 h-4" /> Nova Conta
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-gradient-to-br from-red-500 to-rose-600 p-5 text-white shadow-lg shadow-red-500/20">
          <p className="text-red-200 text-xs font-medium uppercase tracking-wider mb-2">Total Ativo/mês</p>
          <p className="text-2xl font-bold">{fmt(totalActive)}</p>
          <p className="text-red-200 text-xs mt-1">{activeBills.length} contas ativas</p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 p-5 shadow-sm">
          <p className="text-slate-400 text-xs font-medium uppercase tracking-wider mb-2">Ativas</p>
          <p className="text-2xl font-bold text-slate-900 dark:text-white">{activeBills.length}</p>
          <p className="text-slate-400 text-xs mt-1">de {bills.length} cadastradas</p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 p-5 shadow-sm">
          <p className="text-slate-400 text-xs font-medium uppercase tracking-wider mb-2">Próximo vencimento</p>
          {activeBills.length > 0 ? (
            <>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">Dia {activeBills[0].due_day}</p>
              <p className="text-slate-400 text-xs mt-1 truncate">{activeBills[0].name}</p>
            </>
          ) : (
            <p className="text-slate-400 text-sm">—</p>
          )}
        </div>
      </div>

      {/* Bills List */}
      {bills.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 p-16 text-center shadow-sm">
          <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-700 flex items-center justify-center mx-auto mb-4">
            <ReceiptText className="w-8 h-8 text-slate-300" />
          </div>
          <p className="text-slate-600 dark:text-slate-300 font-semibold">Nenhuma conta fixa cadastrada</p>
          <p className="text-slate-400 text-sm mt-1">Adicione suas despesas mensais recorrentes</p>
          <Button onClick={() => { setEditBill(null); setShowForm(true); }} className="mt-4 gap-2 bg-gradient-to-r from-indigo-500 to-violet-600 border-0">
            <Plus className="w-4 h-4" /> Adicionar Conta
          </Button>
        </div>
      ) : (
        <div className="space-y-2">
          {bills.map(bill => {
            const cat = categoryConfig[bill.category] || categoryConfig.outros;
            return (
              <div key={bill.id} className={cn("group rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 p-4 shadow-sm hover:shadow-md hover:border-slate-200 dark:hover:border-slate-600 transition-all duration-200", !bill.active && "opacity-50")}>
                <div className="flex items-center gap-3 sm:gap-4">
                  <div className={cn("w-2 h-10 rounded-full flex-shrink-0", cat.dot)} />
                  <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-slate-700 flex items-center justify-center flex-shrink-0">
                    <ReceiptText className="w-5 h-5 text-slate-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold text-slate-800 dark:text-white text-sm">{bill.name}</p>
                      {!bill.active && <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-400 font-medium">Inativa</span>}
                      <span className={cn("text-[10px] px-2 py-0.5 rounded-full font-semibold capitalize", cat.color)}>{bill.category}</span>
                    </div>
                    <div className="flex items-center gap-3 mt-0.5">
                      <span className="text-xs text-slate-400 flex items-center gap-1"><Calendar className="w-3 h-3" /> Dia {bill.due_day}</span>
                      {bill.notes && <span className="text-xs text-slate-400 truncate">• {bill.notes}</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="font-bold text-red-500 text-sm sm:text-base">{fmt(bill.amount)}</span>
                    <div className="flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => { setEditBill(bill); setShowForm(true); }} className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 transition-all">
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => setDeleteBill(bill)} className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-all">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showForm && <FixedBillForm bill={editBill} onClose={() => setShowForm(false)} onSave={() => { setShowForm(false); loadBills(); }} />}

      <AlertDialog open={!!deleteBill} onOpenChange={() => setDeleteBill(null)}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir conta fixa?</AlertDialogTitle>
            <AlertDialogDescription>"{deleteBill?.name}" será removida permanentemente.</AlertDialogDescription>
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