import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { storage } from "@/lib/storage";

const CATEGORIES = ["moradia", "transporte", "saúde", "educação", "lazer", "contas", "alimentação", "outros"];

export default function FixedBillForm({ bill, onClose, onSave }) {
  const [formData, setFormData] = useState({
    name: bill?.name || "",
    amount: bill?.amount || "",
    due_day: bill?.due_day || "",
    category: bill?.category || "",
    active: bill?.active ?? true,
    notes: bill?.notes || "",
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const data = { ...formData, amount: parseFloat(formData.amount), due_day: parseInt(formData.due_day) };
    if (bill?.id) {
      await storage.entities.FixedBill.update(bill.id, data);
    } else {
      await storage.entities.FixedBill.create(data);
    }
    setLoading(false);
    onSave();
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{bill ? "Editar Conta Fixa" : "Nova Conta Fixa"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <Label>Nome</Label>
            <Input placeholder="Ex: Aluguel" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>Valor (R$)</Label>
              <Input type="number" step="0.01" min="0" placeholder="0,00" value={formData.amount} onChange={e => setFormData({ ...formData, amount: e.target.value })} required />
            </div>
            <div className="space-y-1">
              <Label>Dia de Vencimento</Label>
              <Input type="number" min="1" max="31" placeholder="1-31" value={formData.due_day} onChange={e => setFormData({ ...formData, due_day: e.target.value })} required />
            </div>
          </div>
          <div className="space-y-1">
            <Label>Categoria</Label>
            <Select value={formData.category} onValueChange={v => setFormData({ ...formData, category: v })} required>
              <SelectTrigger><SelectValue placeholder="Selecione..." /></SelectTrigger>
              <SelectContent>
                {CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label>Observações (opcional)</Label>
            <Input placeholder="Ex: Conta de água" value={formData.notes} onChange={e => setFormData({ ...formData, notes: e.target.value })} />
          </div>
          <div className="flex items-center gap-3">
            <Switch checked={formData.active} onCheckedChange={v => setFormData({ ...formData, active: v })} />
            <Label>Conta ativa</Label>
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