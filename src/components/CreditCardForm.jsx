import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { storage } from "@/lib/storage";

const COLORS = ["roxo","azul","verde","preto","vermelho","laranja"];

export default function CreditCardForm({ card, onClose, onSave }) {
  const [form, setForm] = useState({
    name: card?.name || "",
    limit: card?.limit || "",
    current_bill: card?.current_bill || "",
    due_day: card?.due_day || "",
    closing_day: card?.closing_day || "",
    color: card?.color || "roxo",
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const data = {
      ...form,
      limit: parseFloat(form.limit),
      current_bill: parseFloat(form.current_bill || 0),
      due_day: parseInt(form.due_day),
      closing_day: form.closing_day ? parseInt(form.closing_day) : null,
    };
    if (card?.id) {
      await storage.entities.CreditCard.update(card.id, data);
    } else {
      await storage.entities.CreditCard.create(data);
    }
    setLoading(false);
    onSave();
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{card ? "Editar Cartão" : "Novo Cartão"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <Label>Nome do Cartão</Label>
            <Input placeholder="Ex: Nubank, Itaú..." value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>Limite (R$)</Label>
              <Input type="number" min="0" step="0.01" placeholder="0,00" value={form.limit} onChange={e => setForm({...form, limit: e.target.value})} required />
            </div>
            <div className="space-y-1">
              <Label>Fatura Atual (R$)</Label>
              <Input type="number" min="0" step="0.01" placeholder="0,00" value={form.current_bill} onChange={e => setForm({...form, current_bill: e.target.value})} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>Dia de Vencimento</Label>
              <Input type="number" min="1" max="31" placeholder="1-31" value={form.due_day} onChange={e => setForm({...form, due_day: e.target.value})} required />
            </div>
            <div className="space-y-1">
              <Label>Dia de Fechamento</Label>
              <Input type="number" min="1" max="31" placeholder="1-31 (opcional)" value={form.closing_day} onChange={e => setForm({...form, closing_day: e.target.value})} />
            </div>
          </div>
          <div className="space-y-1">
            <Label>Cor do Cartão</Label>
            <Select value={form.color} onValueChange={v => setForm({...form, color: v})}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {COLORS.map(c => <SelectItem key={c} value={c} className="capitalize">{c}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="flex gap-2 pt-2">
            <Button type="button" variant="outline" className="flex-1" onClick={onClose}>Cancelar</Button>
            <Button type="submit" className="flex-1" disabled={loading}>{loading ? "Salvando..." : "Salvar"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}