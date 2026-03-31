import { useState, useEffect } from "react";
import { storage } from "@/lib/storage";
import { Plus, Pencil, Trash2, Target, TrendingUp, Trophy, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import GoalForm from "@/components/GoalForm";
import { cn } from "@/lib/utils";

const fmt = (v) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v);

export default function Goals() {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [deleteGoal, setDeleteGoal] = useState(null);
  const [updateGoal, setUpdateGoal] = useState(null);
  const [updateAmount, setUpdateAmount] = useState("");

  useEffect(() => { loadGoals(); }, []);

  const loadGoals = async () => {
    const data = await storage.entities.Goal.list("-created_date");
    setGoals(data);
    setLoading(false);
  };

  const handleDelete = async () => {
    if (deleteGoal) {
      await storage.entities.Goal.delete(deleteGoal.id);
      setDeleteGoal(null);
      loadGoals();
    }
  };

  const handleEdit = (goal) => { setEditingGoal(goal); setFormOpen(true); };
  const handleFormClose = () => { setFormOpen(false); setEditingGoal(null); };

  const handleUpdateProgress = async () => {
    if (updateGoal && updateAmount) {
      const newCurrent = updateGoal.current + parseFloat(updateAmount);
      await storage.entities.Goal.update(updateGoal.id, { current: newCurrent });
      setUpdateGoal(null);
      setUpdateAmount("");
      loadGoals();
    }
  };

  const getDaysRemaining = (deadline) => {
    const diff = Math.ceil((new Date(deadline) - new Date()) / (1000 * 60 * 60 * 24));
    return diff;
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-500 rounded-full animate-spin" />
    </div>
  );

  const totalGoals = goals.length;
  const completed = goals.filter(g => (g.current / g.target) >= 1).length;
  const totalSaved = goals.reduce((a, g) => a + (g.current || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Metas Financeiras</h1>
          <p className="text-slate-400 mt-1 text-sm">Acompanhe seus objetivos de economia</p>
        </div>
        <Button onClick={() => setFormOpen(true)} className="gap-2 bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-600 hover:to-violet-700 border-0 shadow-md shadow-indigo-500/20 w-full sm:w-auto">
          <Plus className="w-4 h-4" /> Nova Meta
        </Button>
      </div>

      {/* Overview */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 p-4 shadow-sm text-center">
          <p className="text-2xl font-bold text-slate-900 dark:text-white">{totalGoals}</p>
          <p className="text-xs text-slate-400 mt-0.5">Total</p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 p-4 shadow-sm text-center">
          <p className="text-2xl font-bold text-emerald-500">{completed}</p>
          <p className="text-xs text-slate-400 mt-0.5">Alcançadas</p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 p-4 shadow-sm text-center">
          <p className="text-lg font-bold text-indigo-500 leading-tight">{fmt(totalSaved)}</p>
          <p className="text-xs text-slate-400 mt-0.5">Economizado</p>
        </div>
      </div>

      {/* Goals Grid */}
      {goals.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 p-16 text-center shadow-sm">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-100 to-violet-100 dark:from-indigo-500/10 dark:to-violet-500/10 flex items-center justify-center mx-auto mb-4">
            <Target className="w-8 h-8 text-indigo-500" />
          </div>
          <p className="text-slate-700 dark:text-slate-200 font-semibold">Nenhuma meta cadastrada</p>
          <p className="text-slate-400 text-sm mt-1">Comece criando sua primeira meta financeira</p>
          <Button onClick={() => setFormOpen(true)} className="mt-4 gap-2 bg-gradient-to-r from-indigo-500 to-violet-600 border-0">
            <Plus className="w-4 h-4" /> Criar Meta
          </Button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {goals.map(goal => {
            const progress = Math.min((goal.current / goal.target) * 100, 100);
            const days = getDaysRemaining(goal.deadline);
            const isCompleted = progress >= 100;
            const isOverdue = days < 0 && !isCompleted;
            const isNear = days >= 0 && days <= 7 && !isCompleted;

            return (
              <div key={goal.id} className={cn(
                "group rounded-2xl bg-white dark:bg-slate-800 border p-5 shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5",
                isCompleted ? "border-emerald-200 dark:border-emerald-500/30" :
                isOverdue ? "border-amber-200 dark:border-amber-500/30" :
                "border-slate-100 dark:border-slate-700"
              )}>
                {/* Top */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center",
                      isCompleted ? "bg-emerald-50 dark:bg-emerald-500/10" : "bg-gradient-to-br from-indigo-50 to-violet-50 dark:from-indigo-500/10 dark:to-violet-500/10"
                    )}>
                      {isCompleted ? <Trophy className="w-5 h-5 text-emerald-500" /> : <Target className="w-5 h-5 text-indigo-500" />}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-800 dark:text-white text-sm leading-tight">{goal.title}</p>
                      <div className="flex items-center gap-1 mt-0.5">
                        {isCompleted ? (
                          <span className="text-[10px] font-semibold text-emerald-500 bg-emerald-50 dark:bg-emerald-500/10 px-2 py-0.5 rounded-full">Meta alcançada 🎉</span>
                        ) : isOverdue ? (
                          <span className="text-[10px] font-semibold text-amber-500 bg-amber-50 dark:bg-amber-500/10 px-2 py-0.5 rounded-full">Atrasada {Math.abs(days)}d</span>
                        ) : isNear ? (
                          <span className="text-[10px] font-semibold text-red-500 bg-red-50 dark:bg-red-500/10 px-2 py-0.5 rounded-full">Vence em {days}d</span>
                        ) : (
                          <span className="text-[10px] text-slate-400 flex items-center gap-1"><Clock className="w-2.5 h-2.5" />{days} dias</span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => handleEdit(goal)} className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-300 hover:text-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 transition-all">
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => setDeleteGoal(goal)} className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-300 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-all">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Progress */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-slate-400">Progresso</span>
                    <span className={cn("text-xs font-bold", isCompleted ? "text-emerald-500" : "text-indigo-500")}>{progress.toFixed(0)}%</span>
                  </div>
                  <div className="h-2.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div
                      className={cn("h-full rounded-full transition-all duration-700", isCompleted ? "bg-gradient-to-r from-emerald-400 to-emerald-500" : "bg-gradient-to-r from-indigo-400 to-violet-500")}
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500 font-medium">{fmt(goal.current)}</span>
                    <span className="text-slate-400">{fmt(goal.target)}</span>
                  </div>
                </div>

                {/* Footer */}
                <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between">
                  <span className="text-xs text-slate-400">Prazo: {new Date(goal.deadline + "T12:00:00").toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "2-digit" })}</span>
                  {!isCompleted && (
                    <button
                      onClick={() => { setUpdateGoal(goal); setUpdateAmount(""); }}
                      className="flex items-center gap-1.5 text-xs font-semibold text-indigo-500 hover:text-indigo-600 bg-indigo-50 dark:bg-indigo-500/10 hover:bg-indigo-100 dark:hover:bg-indigo-500/20 px-3 py-1.5 rounded-lg transition-all"
                    >
                      <TrendingUp className="w-3.5 h-3.5" /> Atualizar
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <GoalForm open={formOpen} onClose={handleFormClose} goal={editingGoal} onSave={loadGoals} />

      <Dialog open={!!updateGoal} onOpenChange={() => setUpdateGoal(null)}>
        <DialogContent className="sm:max-w-md rounded-2xl">
          <DialogHeader><DialogTitle>Atualizar Progresso</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-slate-500">Adicione um valor ao progresso de <strong className="text-slate-700 dark:text-slate-200">"{updateGoal?.title}"</strong></p>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-700 p-3">
              <p className="text-xs text-slate-400">Valor atual</p>
              <p className="font-bold text-slate-900 dark:text-white">{fmt(updateGoal?.current || 0)}</p>
            </div>
            <Input type="number" min="0" step="0.01" placeholder="Valor a adicionar (R$)" value={updateAmount} onChange={e => setUpdateAmount(e.target.value)} className="rounded-xl" />
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1 rounded-xl" onClick={() => setUpdateGoal(null)}>Cancelar</Button>
              <Button className="flex-1 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 border-0" onClick={handleUpdateProgress} disabled={!updateAmount}>Adicionar</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteGoal} onOpenChange={() => setDeleteGoal(null)}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir meta?</AlertDialogTitle>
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