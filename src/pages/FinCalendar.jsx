import { useState, useEffect } from "react";
import { storage } from "@/lib/storage";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, CheckSquare, ReceiptText, CreditCard } from "lucide-react";
import { cn } from "@/lib/utils";

export default function FinCalendar() {
  const [date, setDate] = useState(new Date());
  const [tasks, setTasks] = useState([]);
  const [bills, setBills] = useState([]);
  const [cards, setCards] = useState([]);

  useEffect(() => {
    Promise.all([
      storage.entities.Task.list(),
      storage.entities.FixedBill.filter({ active: true }),
      storage.entities.CreditCard.list(),
    ]).then(([t, b, c]) => { setTasks(t); setBills(b); setCards(c); });
  }, []);

  const year = date.getFullYear();
  const month = date.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthNames = ["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"];
  const weekDays = ["Dom","Seg","Ter","Qua","Qui","Sex","Sáb"];

  const prevMonth = () => setDate(new Date(year, month - 1, 1));
  const nextMonth = () => setDate(new Date(year, month + 1, 1));

  const getEventsForDay = (day) => {
    const events = [];
    const dateStr = `${year}-${String(month + 1).padStart(2,"0")}-${String(day).padStart(2,"0")}`;

    tasks.filter(t => t.deadline === dateStr).forEach(t => events.push({ type: "task", label: t.title, done: t.completed, priority: t.priority }));
    bills.filter(b => b.due_day === day).forEach(b => events.push({ type: "bill", label: b.name, amount: b.amount }));
    cards.filter(c => c.due_day === day).forEach(c => events.push({ type: "card", label: c.name }));

    return events;
  };

  const fmt = (v) => v?.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  const today = new Date();
  const isToday = (day) => today.getDate() === day && today.getMonth() === month && today.getFullYear() === year;

  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Calendário Financeiro</h1>
        <p className="text-muted-foreground">Vencimentos, tarefas e eventos do mês</p>
      </div>

      <div className="flex gap-4 flex-wrap text-xs">
        <span className="flex items-center gap-1.5"><CheckSquare className="w-3.5 h-3.5 text-primary" /> Tarefa</span>
        <span className="flex items-center gap-1.5"><ReceiptText className="w-3.5 h-3.5 text-expense" /> Conta Fixa</span>
        <span className="flex items-center gap-1.5"><CreditCard className="w-3.5 h-3.5 text-warning" /> Cartão</span>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-lg">{monthNames[month]} {year}</CardTitle>
          <div className="flex gap-1">
            <Button variant="ghost" size="icon" onClick={prevMonth}><ChevronLeft className="w-4 h-4" /></Button>
            <Button variant="ghost" size="icon" onClick={nextMonth}><ChevronRight className="w-4 h-4" /></Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-7 mb-2">
            {weekDays.map(d => (
              <div key={d} className="text-center text-xs font-semibold text-muted-foreground py-2">{d}</div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {cells.map((day, i) => {
              if (!day) return <div key={`empty-${i}`} />;
              const events = getEventsForDay(day);
              return (
                <div key={day} className={cn(
                  "min-h-[72px] rounded-lg p-1.5 border transition-all",
                  isToday(day) ? "border-primary bg-primary/5" : "border-transparent hover:border-border hover:bg-muted/30"
                )}>
                  <p className={cn("text-xs font-semibold mb-1 w-6 h-6 flex items-center justify-center rounded-full",
                    isToday(day) ? "bg-primary text-primary-foreground" : "text-foreground"
                  )}>{day}</p>
                  <div className="space-y-0.5">
                    {events.slice(0, 3).map((ev, j) => (
                      <div key={j} className={cn(
                        "text-[10px] px-1 py-0.5 rounded truncate font-medium",
                        ev.type === "task" ? (ev.done ? "bg-muted text-muted-foreground line-through" : "bg-primary/15 text-primary") :
                        ev.type === "bill" ? "bg-expense/15 text-expense" :
                        "bg-warning/20 text-warning"
                      )}>
                        {ev.label}
                      </div>
                    ))}
                    {events.length > 3 && <p className="text-[10px] text-muted-foreground">+{events.length - 3} mais</p>}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}