import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TrendingUp, TrendingDown, RefreshCw, DollarSign } from "lucide-react";
import { cn } from "@/lib/utils";

const CURRENCIES = [
  { code: "USD-BRL", name: "Dólar Americano", symbol: "USD", flag: "🇺🇸" },
  { code: "EUR-BRL", name: "Euro", symbol: "EUR", flag: "🇪🇺" },
  { code: "GBP-BRL", name: "Libra Esterlina", symbol: "GBP", flag: "🇬🇧" },
  { code: "BTC-BRL", name: "Bitcoin", symbol: "BTC", flag: "₿" },
  { code: "ARS-BRL", name: "Peso Argentino", symbol: "ARS", flag: "🇦🇷" },
  { code: "CAD-BRL", name: "Dólar Canadense", symbol: "CAD", flag: "🇨🇦" },
  { code: "JPY-BRL", name: "Iene Japonês", symbol: "JPY", flag: "🇯🇵" },
  { code: "CHF-BRL", name: "Franco Suíço", symbol: "CHF", flag: "🇨🇭" },
];

export default function Currencies() {
  const [rates, setRates] = useState({});
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState(null);
  const [error, setError] = useState(null);

  const fetchRates = useCallback(async () => {
    setLoading(true);
    setError(null);
    const codes = CURRENCIES.map(c => c.code).join(",");
    const res = await fetch(`https://economia.awesomeapi.com.br/json/last/${codes}`);
    if (!res.ok) throw new Error("Erro ao buscar cotações");
    const data = await res.json();
    const normalized = {};
    Object.values(data).forEach(r => {
      normalized[r.code + "-" + r.codein] = {
        bid: parseFloat(r.bid),
        pctChange: parseFloat(r.pctChange),
        high: parseFloat(r.high),
        low: parseFloat(r.low),
        name: r.name,
      };
    });
    setRates(normalized);
    setLastUpdate(new Date());
    setLoading(false);
  }, []);

  useEffect(() => { fetchRates(); }, [fetchRates]);

  // Auto-refresh every 5 minutes
  useEffect(() => {
    const interval = setInterval(fetchRates, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [fetchRates]);

  const fmt = (v, decimals = 4) => v?.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: decimals });
  const fmtBRL = (v) => v?.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-3xl font-bold">Cotação de Moedas</h1>
          <p className="text-muted-foreground">
            Valores em tempo real em BRL
            {lastUpdate && <span> · Atualizado às {lastUpdate.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}</span>}
          </p>
        </div>
        <Button variant="outline" onClick={fetchRates} disabled={loading} className="gap-2">
          <RefreshCw className={cn("w-4 h-4", loading && "animate-spin")} />
          Atualizar
        </Button>
      </div>

      {error && <div className="p-4 rounded-lg bg-destructive/10 text-destructive text-sm">{error}</div>}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {CURRENCIES.map((currency) => {
          const rate = rates[currency.code];
          const up = rate?.pctChange >= 0;
          return (
            <Card key={currency.code} className={cn("transition-all hover:shadow-md", !loading && rate && (up ? "border-income/30" : "border-expense/30"))}>
              <CardContent className="p-5">
                {loading ? (
                  <div className="space-y-3 animate-pulse">
                    <div className="h-4 bg-muted rounded w-3/4" />
                    <div className="h-8 bg-muted rounded w-1/2" />
                    <div className="h-3 bg-muted rounded w-full" />
                  </div>
                ) : rate ? (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{currency.flag}</span>
                        <div>
                          <p className="font-bold text-sm">{currency.symbol}</p>
                          <p className="text-xs text-muted-foreground">{currency.name}</p>
                        </div>
                      </div>
                      <div className={cn("flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full",
                        up ? "bg-income/10 text-income" : "bg-expense/10 text-expense"
                      )}>
                        {up ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                        {up ? "+" : ""}{rate.pctChange.toFixed(2)}%
                      </div>
                    </div>
                    <p className="text-2xl font-bold">{fmtBRL(rate.bid)}</p>
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Mín: {fmtBRL(rate.low)}</span>
                      <span>Máx: {fmtBRL(rate.high)}</span>
                    </div>
                  </div>
                ) : (
                  <div className="text-center text-muted-foreground text-sm py-4">Sem dados</div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><DollarSign className="w-5 h-5" /> Tabela de Cotações</CardTitle></CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-2 text-muted-foreground font-medium">Moeda</th>
                  <th className="text-right py-3 px-2 text-muted-foreground font-medium">Compra (BRL)</th>
                  <th className="text-right py-3 px-2 text-muted-foreground font-medium">Mínima</th>
                  <th className="text-right py-3 px-2 text-muted-foreground font-medium">Máxima</th>
                  <th className="text-right py-3 px-2 text-muted-foreground font-medium">Variação</th>
                </tr>
              </thead>
              <tbody>
                {CURRENCIES.map(currency => {
                  const rate = rates[currency.code];
                  const up = rate?.pctChange >= 0;
                  return (
                    <tr key={currency.code} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                      <td className="py-3 px-2">
                        <span className="mr-2">{currency.flag}</span>
                        <span className="font-medium">{currency.symbol}</span>
                        <span className="text-muted-foreground ml-2 hidden sm:inline">{currency.name}</span>
                      </td>
                      <td className="py-3 px-2 text-right font-semibold">{loading ? "..." : rate ? fmtBRL(rate.bid) : "-"}</td>
                      <td className="py-3 px-2 text-right text-muted-foreground">{loading ? "..." : rate ? fmtBRL(rate.low) : "-"}</td>
                      <td className="py-3 px-2 text-right text-muted-foreground">{loading ? "..." : rate ? fmtBRL(rate.high) : "-"}</td>
                      <td className="py-3 px-2 text-right">
                        {loading ? "..." : rate ? (
                          <span className={cn("font-semibold", up ? "text-income" : "text-expense")}>
                            {up ? "+" : ""}{rate.pctChange.toFixed(2)}%
                          </span>
                        ) : "-"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}