import { cn } from "@/lib/utils";

export default function StatCard({ title, value, icon: Icon, trend, trendUp, className, variant = "default" }) {
  const variants = {
    default: "bg-card",
    income: "bg-gradient-to-br from-income/10 to-income/5 border-income/20",
    expense: "bg-gradient-to-br from-expense/10 to-expense/5 border-expense/20",
    primary: "bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20",
  };

  const iconVariants = {
    default: "bg-muted text-muted-foreground",
    income: "bg-income/20 text-income",
    expense: "bg-expense/20 text-expense",
    primary: "bg-primary/20 text-primary",
  };

  return (
    <div className={cn(
      "rounded-xl border p-5 transition-all hover:shadow-lg",
      variants[variant],
      className
    )}>
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <p className="text-sm text-muted-foreground font-medium">{title}</p>
          <p className="text-2xl font-bold tracking-tight">{value}</p>
          {trend && (
            <p className={cn(
              "text-xs font-medium flex items-center gap-1",
              trendUp ? "text-income" : "text-expense"
            )}>
              {trendUp ? "↑" : "↓"} {trend}
            </p>
          )}
        </div>
        {Icon && (
          <div className={cn(
            "w-10 h-10 rounded-lg flex items-center justify-center",
            iconVariants[variant]
          )}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
    </div>
  );
}