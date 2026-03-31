import { useState, useEffect } from "react";
import { storage } from "@/lib/storage";
import { Plus, Pencil, Trash2, Filter, CheckSquare, Clock, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import TaskForm from "@/components/TaskForm";
import { cn } from "@/lib/utils";

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [deleteTask, setDeleteTask] = useState(null);
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterPriority, setFilterPriority] = useState("all");

  useEffect(() => { loadTasks(); }, []);

  const loadTasks = async () => {
    const data = await storage.entities.Task.list("-created_date");
    setTasks(data);
    setLoading(false);
  };

  const handleToggleComplete = async (task) => {
    await storage.entities.Task.update(task.id, { completed: !task.completed });
    loadTasks();
  };

  const handleDelete = async () => {
    if (deleteTask) {
      await storage.entities.Task.delete(deleteTask.id);
      setDeleteTask(null);
      loadTasks();
    }
  };

  const handleEdit = (task) => { setEditingTask(task); setFormOpen(true); };
  const handleFormClose = () => { setFormOpen(false); setEditingTask(null); };

  const filtered = tasks.filter(task => {
    if (filterStatus === "pending" && task.completed) return false;
    if (filterStatus === "completed" && !task.completed) return false;
    if (filterPriority !== "all" && task.priority !== filterPriority) return false;
    return true;
  });

  const isOverdue = (deadline, completed) => !completed && new Date(deadline + "T12:00:00") < new Date();

  const pending = tasks.filter(t => !t.completed).length;
  const completed = tasks.filter(t => t.completed).length;
  const overdue = tasks.filter(t => isOverdue(t.deadline, t.completed)).length;

  const priorityConfig = {
    alta: { label: "Alta", dot: "bg-red-400", badge: "bg-red-50 text-red-500 dark:bg-red-500/10" },
    media: { label: "Média", dot: "bg-amber-400", badge: "bg-amber-50 text-amber-500 dark:bg-amber-500/10" },
    baixa: { label: "Baixa", dot: "bg-slate-300", badge: "bg-slate-100 text-slate-400 dark:bg-slate-600" },
  };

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
          <h1 className="text-2xl lg:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Tarefas</h1>
          <p className="text-slate-400 mt-1 text-sm">Gerencie suas tarefas e compromissos</p>
        </div>
        <Button onClick={() => setFormOpen(true)} className="gap-2 bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-600 hover:to-violet-700 border-0 shadow-md shadow-indigo-500/20 w-full sm:w-auto">
          <Plus className="w-4 h-4" /> Nova Tarefa
        </Button>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 p-4 shadow-sm text-center">
          <p className="text-2xl font-bold text-slate-900 dark:text-white">{pending}</p>
          <p className="text-xs text-slate-400 mt-0.5">Pendentes</p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 p-4 shadow-sm text-center">
          <p className="text-2xl font-bold text-emerald-500">{completed}</p>
          <p className="text-xs text-slate-400 mt-0.5">Concluídas</p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 p-4 shadow-sm text-center">
          <p className="text-2xl font-bold text-red-500">{overdue}</p>
          <p className="text-xs text-slate-400 mt-0.5">Atrasadas</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-center">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400 flex-shrink-0" />
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-36 h-9 text-sm border-slate-200 dark:border-slate-600 rounded-xl"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas</SelectItem>
              <SelectItem value="pending">Pendentes</SelectItem>
              <SelectItem value="completed">Concluídas</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Select value={filterPriority} onValueChange={setFilterPriority}>
          <SelectTrigger className="w-36 h-9 text-sm border-slate-200 dark:border-slate-600 rounded-xl"><SelectValue placeholder="Prioridade" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas</SelectItem>
            <SelectItem value="alta">Alta</SelectItem>
            <SelectItem value="media">Média</SelectItem>
            <SelectItem value="baixa">Baixa</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Tasks List */}
      <div className="space-y-2">
        {filtered.length === 0 ? (
          <div className="rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 p-12 text-center shadow-sm">
            <div className="w-12 h-12 rounded-full bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center mx-auto mb-3">
              <CheckSquare className="w-6 h-6 text-emerald-400" />
            </div>
            <p className="text-slate-500 font-medium">Nenhuma tarefa encontrada</p>
          </div>
        ) : (
          filtered.map(task => {
            const overdue = isOverdue(task.deadline, task.completed);
            const pConf = priorityConfig[task.priority] || priorityConfig.baixa;
            return (
              <div key={task.id} className={cn(
                "group rounded-2xl bg-white dark:bg-slate-800 border p-4 shadow-sm hover:shadow-md transition-all duration-200",
                task.completed ? "border-slate-100 dark:border-slate-700 opacity-60" :
                overdue ? "border-red-200 dark:border-red-500/30 bg-red-50/30 dark:bg-red-500/5" :
                "border-slate-100 dark:border-slate-700 hover:border-slate-200 dark:hover:border-slate-600"
              )}>
                <div className="flex items-start gap-3 sm:gap-4">
                  <div className="mt-0.5 flex-shrink-0">
                    <Checkbox checked={task.completed} onCheckedChange={() => handleToggleComplete(task)} className="data-[state=checked]:bg-emerald-500 data-[state=checked]:border-emerald-500" />
                  </div>
                  <div className={cn("w-1.5 h-8 rounded-full flex-shrink-0 mt-0.5", pConf.dot)} />
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className={cn("font-semibold text-sm text-slate-800 dark:text-white", task.completed && "line-through text-slate-400")}>{task.title}</p>
                      <span className={cn("text-[10px] px-2 py-0.5 rounded-full font-semibold", pConf.badge)}>{pConf.label}</span>
                      {overdue && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold bg-red-100 text-red-600 flex items-center gap-1">
                          <AlertTriangle className="w-2.5 h-2.5" /> Atrasada
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 mt-1">
                      <Clock className="w-3 h-3 text-slate-300" />
                      <p className={cn("text-xs", overdue ? "text-red-400 font-medium" : "text-slate-400")}>
                        Prazo: {new Date(task.deadline + "T12:00:00").toLocaleDateString("pt-BR")}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-0.5 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => handleEdit(task)} className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 transition-all">
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => setDeleteTask(task)} className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-all">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      <TaskForm open={formOpen} onClose={handleFormClose} task={editingTask} onSave={loadTasks} />

      <AlertDialog open={!!deleteTask} onOpenChange={() => setDeleteTask(null)}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir tarefa?</AlertDialogTitle>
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