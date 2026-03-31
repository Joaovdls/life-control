import { useState, useEffect } from "react";
import { storage } from "@/lib/storage";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend, LineChart, Line } from "recharts";
import { TrendingUp, TrendingDown, DollarSign, BarChart2 } from "lucide-react";

const COLORS = ["#6366f1","#10b981","#f59e0b","#ef4444","#8b5cf6","#06b6d4","#f97316","#84cc16"];

export default function Reports() {
  const [transactions, setTransactions] = useState([]);
  const [year, setYear] = useState(new Date().getFullYear().toString());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    storage.entities.Transaction.list("-date", 500).then(data => {
      setTransactions(data);
      setLoading(false);
    });
  }, []);

  const fmt = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

  const filtered = transactions.filter(t => t.date?.startsWith(year));

  // Monthly income vs expense
  const months = ["Jan","Fev","Mar","Abr","Mai","Jun","Jul","Ago","Set","Out","Nov","Dez"];
  const monthlyData = months.map((name, i) => {
    const mo = String(i + 1).padStart(2, "0");
    const moTx = filtered.filter(t => t.date?.startsWith(`${year}-${mo}`));
    return {
      name,
      Entradas: moTx.filter(t => t.type === "entrada").reduce((s, t) => s + t.amount, 0),
      Saídas: moTx.filter(t => t.type === "saida").reduce((s, t) => s + t.amount, 0),
    };
  });

  // By category (expenses)
  const catMap = {};
  filtered.filter(t => t.type === "saida").forEach(t => {
    catMap[t.category] = (catMap[t.category] || 0) + t.amount;
  });
  const catData = Object.entries(catMap).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);

  const totalIn = filtered.filter(t => t.type === "entrada").reduce((s, t) => s + t.amount, 0);
  const totalOut = filtered.filter(t => t.type === "saida").reduce((s, t) => s + t.amount, 0);
  const balance = totalIn - totalOut;

  const years = [...new Set(transactions.map(t => t.date?.slice(0, 4)))].filter(Boolean).sort().reverse();
  if (!years.includes(year)) years.unshift(year);

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-3xl font-bold">Relatórios</h1>
          <p className="text-muted-foreground">Análise financeira detalhada</p>
        </div>
        <Select value={year} onValueChange={setYear}>
          <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
          <SelectContent>{years.map(y => <SelectItem key={y} value={y}>{y}</SelectItem>)}</SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="bg-gradient-to-br from-income/10 to-income/5 border-income/20">
          <CardContent className="p-5 flex items-center gap-4">
            <TrendingUp className="w-8 h-8 text-income" />
            <div><p className="text-sm text-muted-foreground">Total Entradas</p><p className="text-xl font-bold text-income">{fmt(totalIn)}</p></div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-expense/10 to-expense/5 border-expense/20">
          <CardContent className="p-5 flex items-center gap-4">
            <TrendingDown className="w-8 h-8 text-expense" />
            <div><p className="text-sm text-muted-foreground">Total Saídas</p><p className="text-xl font-bold text-expense">{fmt(totalOut)}</p></div>
          </CardContent>
        </Card>
        <Card className={`bg-gradient-to-br ${balance >= 0 ? "from-primary/10 to-primary/5 border-primary/20" : "from-expense/10 to-expense/5 border-expense/20"}`}>
          <CardContent className="p-5 flex items-center gap-4">
            <DollarSign className={`w-8 h-8 ${balance >= 0 ? "text-primary" : "text-expense"}`} />
            <div><p className="text-sm text-muted-foreground">Saldo do Ano</p><p className={`text-xl font-bold ${balance >= 0 ? "text-primary" : "text-expense"}`}>{fmt(balance)}</p></div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><BarChart2 className="w-5 h-5" /> Entradas vs Saídas por Mês</CardTitle></CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} tickFormatter={v => `R$${(v/1000).toFixed(0)}k`} />
              <Tooltip formatter={(v) => fmt(v)} />
              <Legend />
              <Bar dataKey="Entradas" fill="hsl(var(--income))" radius={[4,4,0,0]} />
              <Bar dataKey="Saídas" fill="hsl(var(--expense))" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>Gastos por Categoria</CardTitle></CardHeader>
          <CardContent>
            {catData.length === 0 ? <p className="text-muted-foreground text-sm text-center py-8">Sem dados</p> : (
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie data={catData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                    {catData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip formatter={(v) => fmt(v)} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Top Categorias de Gasto</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {catData.slice(0, 6).map((cat, i) => (
              <div key={cat.name} className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="font-medium capitalize">{cat.name}</span>
                  <span className="text-muted-foreground">{fmt(cat.value)}</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${(cat.value / catData[0].value) * 100}%`, backgroundColor: COLORS[i % COLORS.length] }} />
                </div>
              </div>
            ))}
            {catData.length === 0 && <p className="text-muted-foreground text-sm text-center py-8">Sem dados de saídas</p>}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}