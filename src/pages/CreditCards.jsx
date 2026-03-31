import { useState, useEffect } from "react";
import { storage } from "@/lib/storage";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Plus, Pencil, Trash2, CreditCard } from "lucide-react";
import { cn } from "@/lib/utils";
import CreditCardForm from "@/components/CreditCardForm";

export default function CreditCards() {
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editCard, setEditCard] = useState(null);
  const [deleteCard, setDeleteCard] = useState(null);

  useEffect(() => { loadCards(); }, []);

  const loadCards = async () => {
    const data = await storage.entities.CreditCard.list();
    setCards(data);
    setLoading(false);
  };

  const handleDelete = async () => {
    if (deleteCard) {
      await storage.entities.CreditCard.delete(deleteCard.id);
      setDeleteCard(null);
      loadCards();
    }
  };

  const fmt = (v) => (v || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

  const CARD_COLORS = {
    roxo: "from-purple-600 to-purple-800",
    azul: "from-blue-500 to-blue-700",
    verde: "from-emerald-500 to-emerald-700",
    preto: "from-gray-700 to-gray-900",
    vermelho: "from-red-500 to-red-700",
    laranja: "from-orange-500 to-orange-700",
  };

  const totalLimit = cards.reduce((s, c) => s + (c.limit || 0), 0);
  const totalUsed = cards.reduce((s, c) => s + (c.current_bill || 0), 0);

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Cartões de Crédito</h1>
          <p className="text-muted-foreground">Gerencie seus cartões e faturas</p>
        </div>
        <Button onClick={() => { setEditCard(null); setShowForm(true); }} className="gap-2">
          <Plus className="w-4 h-4" /> Novo Cartão
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card><CardContent className="p-5"><p className="text-sm text-muted-foreground">Limite Total</p><p className="text-2xl font-bold">{fmt(totalLimit)}</p></CardContent></Card>
        <Card className="bg-gradient-to-br from-expense/10 to-expense/5 border-expense/20"><CardContent className="p-5"><p className="text-sm text-muted-foreground">Fatura Total</p><p className="text-2xl font-bold text-expense">{fmt(totalUsed)}</p></CardContent></Card>
        <Card className="bg-gradient-to-br from-income/10 to-income/5 border-income/20"><CardContent className="p-5"><p className="text-sm text-muted-foreground">Disponível Total</p><p className="text-2xl font-bold text-income">{fmt(totalLimit - totalUsed)}</p></CardContent></Card>
      </div>

      {cards.length === 0 ? (
        <Card><CardContent className="flex flex-col items-center justify-center py-16 gap-3">
          <CreditCard className="w-12 h-12 text-muted-foreground/40" />
          <p className="text-muted-foreground">Nenhum cartão cadastrado</p>
          <Button variant="outline" onClick={() => { setEditCard(null); setShowForm(true); }}>Adicionar cartão</Button>
        </CardContent></Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {cards.map((card) => {
            const pct = card.limit ? Math.min((card.current_bill / card.limit) * 100, 100) : 0;
            const colorClass = CARD_COLORS[card.color] || CARD_COLORS.roxo;
            return (
              <div key={card.id} className="space-y-3">
                {/* Visual Card */}
                <div className={cn("rounded-2xl p-5 text-white bg-gradient-to-br shadow-lg relative overflow-hidden h-44", colorClass)}>
                  <div className="absolute top-0 right-0 w-32 h-32 rounded-full bg-white/10 -translate-y-8 translate-x-8" />
                  <div className="absolute bottom-0 left-0 w-24 h-24 rounded-full bg-white/10 translate-y-8 -translate-x-8" />
                  <div className="relative z-10 flex flex-col h-full justify-between">
                    <div className="flex justify-between items-start">
                      <p className="font-bold text-lg">{card.name}</p>
                      <CreditCard className="w-6 h-6 opacity-80" />
                    </div>
                    <div>
                      <p className="text-xs opacity-70">Fatura atual</p>
                      <p className="text-2xl font-bold">{fmt(card.current_bill)}</p>
                      <div className="flex justify-between text-xs opacity-70 mt-1">
                        <span>Limite: {fmt(card.limit)}</span>
                        <span>Vence dia {card.due_day}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Usage bar */}
                <Card>
                  <CardContent className="p-4 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Limite utilizado</span>
                      <span className={cn("font-semibold", pct > 80 ? "text-expense" : pct > 50 ? "text-warning" : "text-income")}>{pct.toFixed(0)}%</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: pct > 80 ? "hsl(var(--expense))" : pct > 50 ? "hsl(var(--warning))" : "hsl(var(--income))" }} />
                    </div>
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Disponível: {fmt(card.limit - card.current_bill)}</span>
                      {card.closing_day && <span>Fecha dia {card.closing_day}</span>}
                    </div>
                    <div className="flex gap-1 pt-1">
                      <Button variant="outline" size="sm" className="flex-1" onClick={() => { setEditCard(card); setShowForm(true); }}><Pencil className="w-3.5 h-3.5 mr-1" /> Editar</Button>
                      <Button variant="outline" size="sm" className="text-destructive hover:text-destructive" onClick={() => setDeleteCard(card)}><Trash2 className="w-3.5 h-3.5" /></Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            );
          })}
        </div>
      )}

      {showForm && <CreditCardForm card={editCard} onClose={() => setShowForm(false)} onSave={() => { setShowForm(false); loadCards(); }} />}

      <AlertDialog open={!!deleteCard} onOpenChange={() => setDeleteCard(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir cartão?</AlertDialogTitle>
            <AlertDialogDescription>"{deleteCard?.name}" será removido permanentemente.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">Excluir</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}