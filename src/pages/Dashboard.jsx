import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { storage } from "@/lib/storage";
import { TrendingUp, TrendingDown, Wallet, CheckSquare, ArrowRight, Target, Sparkles } from "lucide-react";
import { PieChart, Pie, Cell, AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

const COLORS = ["#6366f1", "#8b5cf6", "#06b6d4", "#22c55e", "#f59e0b", "#ef4444"];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 shadow-xl text-sm">
        <p className="text-slate-500 text-xs mb-1">{label}</p>
        <p className="font-bold text-slate-900 dark:text-white">
          {new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(payload[0].value)}
        </p>
      </div>
    );
  }
  return null;
};

export default function Dashboard() {
  const [transactions, setTransactions] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    const [transactionsData, tasksData, goalsData] = await Promise.all([
      storage.entities.Transaction.list("-date", 100),
      storage.entities.Task.list("-deadline", 50),
      storage.entities.Goal.list("-deadline", 50),
    ]);
    setTransactions(transactionsData);
    setTasks(tasksData);
    setGoals(goalsData);
    setLoading(false);
  };

  const totalIncome = transactions.filter(t => t.type === "entrada").reduce((a, t) => a + t.amount, 0);
  const totalExpense = transactions.filter(t => t.type === "saida").reduce((a, t) => a + t.amount, 0);
  const balance = totalIncome - totalExpense;
  const pendingTasks = tasks.filter(t => !t.completed).length;

  const expensesByCategory = transactions.filter(t => t.type === "saida").reduce((acc, t) => {
    acc[t.category] = (acc[t.category] || 0) + t.amount;
    return acc;
  }, {});
  const pieData = Object.entries(expensesByCategory).map(([name, value]) => ({ name, value }));

  const last30Days = [...Array(30)].map((_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (29 - i));
    return date.toISOString().split("T")[0];
  });

  const balanceOverTime = last30Days.map(date => {
    const dayTx = transactions.filter(t => t.date <= date);
    const inc = dayTx.filter(t => t.type === "entrada").reduce((a, t) => a + t.amount, 0);
    const exp = dayTx.filter(t => t.type === "saida").reduce((a, t) => a + t.amount, 0);
    return {
      date: new Date(date + "T12:00:00").toLocaleDateString("pt-BR", { day: "2-digit", month: "short" }),
      saldo: inc - exp,
    };
  });

  const fmt = (v) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-500 rounded-full animate-spin" />
          <p className="text-sm text-slate-400">Carregando...</p>
        </div>
      </div>
    );
  }

  const now = new Date();
  const hour = now.getHours();
  const greeting = hour < 12 ? "Bom dia" : hour < 18 ? "Boa tarde" : "Boa noite";

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-slate-400 font-medium mb-1 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            {greeting}! 👋
          </p>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Visão Geral</h1>
          <p className="text-slate-400 mt-1 text-sm">
            {now.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Saldo Atual — hero card */}
        <div className="col-span-2 lg:col-span-1 relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-500 via-indigo-600 to-violet-600 p-5 text-white shadow-lg shadow-indigo-500/25 hover:shadow-xl hover:shadow-indigo-500/30 transition-all duration-300 hover:-translate-y-0.5">
          <div className="absolute -top-6 -right-6 w-24 h-24 rounded-full bg-white/10" />
          <div className="absolute -bottom-8 -left-4 w-32 h-32 rounded-full bg-white/5" />
          <div className="relative">
            <div className="flex items-center justify-between mb-3">
              <p className="text-indigo-200 text-xs font-medium uppercase tracking-wider">Saldo Atual</p>
              <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center">
                <Wallet className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-bold tracking-tight">{fmt(balance)}</p>
            <p className="text-indigo-200 text-xs mt-1.5">
              {transactions.length} transações registradas
            </p>
          </div>
        </div>

        {/* Entradas */}
        <div className="rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 p-5 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-300">
          <div className="flex items-center justify-between mb-3">
            <p className="text-slate-400 text-xs font-medium uppercase tracking-wider">Entradas</p>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-emerald-500" />
            </div>
          </div>
          <p className="text-xl font-bold text-slate-900 dark:text-white">{fmt(totalIncome)}</p>
          <div className="flex items-center gap-1 mt-1.5">
            <span className="text-xs font-medium text-emerald-500 bg-emerald-50 dark:bg-emerald-500/10 px-1.5 py-0.5 rounded-full">
              {transactions.filter(t => t.type === "entrada").length} registros
            </span>
          </div>
        </div>

        {/* Saídas */}
        <div className="rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 p-5 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-300">
          <div className="flex items-center justify-between mb-3">
            <p className="text-slate-400 text-xs font-medium uppercase tracking-wider">Saídas</p>
            <div className="w-8 h-8 rounded-lg bg-red-50 dark:bg-red-500/10 flex items-center justify-center">
              <TrendingDown className="w-4 h-4 text-red-500" />
            </div>
          </div>
          <p className="text-xl font-bold text-slate-900 dark:text-white">{fmt(totalExpense)}</p>
          <div className="flex items-center gap-1 mt-1.5">
            <span className="text-xs font-medium text-red-500 bg-red-50 dark:bg-red-500/10 px-1.5 py-0.5 rounded-full">
              {transactions.filter(t => t.type === "saida").length} registros
            </span>
          </div>
        </div>

        {/* Tarefas */}
        <div className="rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 p-5 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-300">
          <div className="flex items-center justify-between mb-3">
            <p className="text-slate-400 text-xs font-medium uppercase tracking-wider">Pendentes</p>
            <div className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-500/10 flex items-center justify-center">
              <CheckSquare className="w-4 h-4 text-amber-500" />
            </div>
          </div>
          <p className="text-xl font-bold text-slate-900 dark:text-white">{pendingTasks}</p>
          <div className="flex items-center gap-1 mt-1.5">
            <span className="text-xs font-medium text-amber-500 bg-amber-50 dark:bg-amber-500/10 px-1.5 py-0.5 rounded-full">
              tarefas abertas
            </span>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-5 gap-6">
        {/* Balance Evolution — wider */}
        <div className="lg:col-span-3 rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="font-semibold text-slate-900 dark:text-white">Evolução do Saldo</h2>
              <p className="text-xs text-slate-400 mt-0.5">Últimos 30 dias</p>
            </div>
          </div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={balanceOverTime} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="balanceGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366f1" stopOpacity={0.25} />
                    <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#94a3b8" }} tickLine={false} axisLine={false} interval={6} />
                <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} tickLine={false} axisLine={false} tickFormatter={v => `R$${(v/1000).toFixed(0)}k`} />
                <Tooltip content={<CustomTooltip />} cursor={{ stroke: "#6366f1", strokeWidth: 1, strokeDasharray: "4 4" }} />
                <Area type="monotone" dataKey="saldo" stroke="#6366f1" strokeWidth={2.5} fill="url(#balanceGradient)" dot={false} activeDot={{ r: 5, fill: "#6366f1", stroke: "#fff", strokeWidth: 2 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie Chart */}
        <div className="lg:col-span-2 rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 p-6 shadow-sm">
          <div className="mb-4">
            <h2 className="font-semibold text-slate-900 dark:text-white">Gastos por Categoria</h2>
            <p className="text-xs text-slate-400 mt-0.5">Distribuição total</p>
          </div>
          {pieData.length > 0 ? (
            <>
              <div className="h-40">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={45} outerRadius={68} paddingAngle={3} dataKey="value" strokeWidth={0}>
                      {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip formatter={(v) => [fmt(v), ""]} contentStyle={{ borderRadius: "12px", border: "1px solid #e2e8f0", boxShadow: "0 10px 25px rgba(0,0,0,0.1)", fontSize: "12px" }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2 mt-2">
                {pieData.slice(0, 4).map((entry, i) => (
                  <div key={entry.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                      <span className="text-xs text-slate-600 dark:text-slate-300 capitalize truncate max-w-[100px]">{entry.name}</span>
                    </div>
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">{fmt(entry.value)}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="h-48 flex flex-col items-center justify-center gap-2">
              <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center">
                <TrendingDown className="w-5 h-5 text-slate-300" />
              </div>
              <p className="text-sm text-slate-400">Nenhuma saída registrada</p>
            </div>
          )}
        </div>
      </div>

      {/* Goals and Tasks */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Goals */}
        <div className="rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-violet-50 dark:bg-violet-500/10 flex items-center justify-center">
                <Target className="w-4 h-4 text-violet-500" />
              </div>
              <div>
                <h2 className="font-semibold text-slate-900 dark:text-white text-sm">Metas Financeiras</h2>
                <p className="text-xs text-slate-400">{goals.length} metas cadastradas</p>
              </div>
            </div>
            <Link to="/metas" className="flex items-center gap-1 text-xs text-indigo-500 hover:text-indigo-600 font-medium transition-colors">
              Ver todas <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="space-y-4">
            {goals.length === 0 ? (
              <div className="text-center py-8">
                <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center mx-auto mb-2">
                  <Target className="w-5 h-5 text-slate-300" />
                </div>
                <p className="text-sm text-slate-400">Nenhuma meta cadastrada</p>
              </div>
            ) : (
              goals.slice(0, 3).map((goal) => {
                const progress = Math.min((goal.current / goal.target) * 100, 100);
                const isNearComplete = progress >= 80;
                return (
                  <div key={goal.id} className="space-y-2">
                    <div className="flex justify-between items-end">
                      <span className="text-sm font-medium text-slate-700 dark:text-slate-200 truncate max-w-[55%]">{goal.title}</span>
                      <div className="text-right">
                        <span className="text-xs text-slate-400">{fmt(goal.current)}</span>
                        <span className="text-xs text-slate-300 mx-1">/</span>
                        <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">{fmt(goal.target)}</span>
                      </div>
                    </div>
                    <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div
                        className={cn("h-full rounded-full transition-all duration-700", isNearComplete ? "bg-gradient-to-r from-emerald-400 to-emerald-500" : "bg-gradient-to-r from-indigo-400 to-violet-500")}
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                    <div className="flex justify-between">
                      <span className="text-xs text-slate-400">Prazo: {new Date(goal.deadline + "T12:00:00").toLocaleDateString("pt-BR", { day: "2-digit", month: "short" })}</span>
                      <span className={cn("text-xs font-bold", isNearComplete ? "text-emerald-500" : "text-indigo-500")}>{progress.toFixed(0)}%</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Pending Tasks */}
        <div className="rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-500/10 flex items-center justify-center">
                <CheckSquare className="w-4 h-4 text-amber-500" />
              </div>
              <div>
                <h2 className="font-semibold text-slate-900 dark:text-white text-sm">Tarefas Pendentes</h2>
                <p className="text-xs text-slate-400">{pendingTasks} tarefas abertas</p>
              </div>
            </div>
            <Link to="/tarefas" className="flex items-center gap-1 text-xs text-indigo-500 hover:text-indigo-600 font-medium transition-colors">
              Ver todas <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="space-y-2.5">
            {tasks.filter(t => !t.completed).length === 0 ? (
              <div className="text-center py-8">
                <div className="w-10 h-10 rounded-full bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center mx-auto mb-2">
                  <CheckSquare className="w-5 h-5 text-emerald-400" />
                </div>
                <p className="text-sm text-slate-400">Tudo em dia! 🎉</p>
              </div>
            ) : (
              tasks.filter(t => !t.completed).slice(0, 4).map((task) => {
                const isOverdue = new Date(task.deadline + "T12:00:00") < new Date();
                return (
                  <div key={task.id} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-700/50 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors duration-200">
                    <div className={cn("w-2 h-8 rounded-full flex-shrink-0",
                      task.priority === "alta" ? "bg-red-400" :
                      task.priority === "media" ? "bg-amber-400" : "bg-slate-300"
                    )} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-700 dark:text-slate-200 truncate">{task.title}</p>
                      <p className={cn("text-xs mt-0.5", isOverdue ? "text-red-400 font-medium" : "text-slate-400")}>
                        {isOverdue ? "⚠ Atrasada · " : ""}
                        {new Date(task.deadline + "T12:00:00").toLocaleDateString("pt-BR")}
                      </p>
                    </div>
                    <span className={cn(
                      "text-xs px-2 py-1 rounded-lg font-semibold flex-shrink-0",
                      task.priority === "alta" ? "bg-red-50 text-red-500 dark:bg-red-500/10" :
                      task.priority === "media" ? "bg-amber-50 text-amber-500 dark:bg-amber-500/10" :
                      "bg-slate-100 text-slate-400 dark:bg-slate-600 dark:text-slate-400"
                    )}>
                      {task.priority === "alta" ? "Alta" : task.priority === "media" ? "Média" : "Baixa"}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}