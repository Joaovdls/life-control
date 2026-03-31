import { Outlet, Link, useLocation } from "react-router-dom";
import { LayoutDashboard, CheckSquare, Wallet, Target, Bell, Menu, X, ReceiptText, CreditCard, BarChart2, CalendarDays, TrendingUp, ChevronRight } from "lucide-react";
import { useState, useEffect } from "react";
import { storage } from "@/lib/storage";
import { cn } from "@/lib/utils";

const navItems = [
  { path: "/", icon: LayoutDashboard, label: "Dashboard" },
  { path: "/transacoes", icon: Wallet, label: "Transações" },
  { path: "/contas-fixas", icon: ReceiptText, label: "Contas Fixas" },
  { path: "/cartoes", icon: CreditCard, label: "Cartões" },
  { path: "/metas", icon: Target, label: "Metas" },
  { path: "/tarefas", icon: CheckSquare, label: "Tarefas" },
  { path: "/relatorios", icon: BarChart2, label: "Relatórios" },
  { path: "/calendario", icon: CalendarDays, label: "Calendário" },
  { path: "/moedas", icon: TrendingUp, label: "Moedas" },
];

export default function Layout() {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);

  useEffect(() => { loadNotifications(); }, [location]);

  const loadNotifications = async () => {
    const today = new Date();
    const twoDaysLater = new Date(today);
    twoDaysLater.setDate(twoDaysLater.getDate() + 2);
    const tasks = await storage.entities.Task.filter({ completed: false });
    const alerts = [];
    tasks.forEach(task => {
      const deadline = new Date(task.deadline);
      if (deadline <= twoDaysLater && deadline >= today) {
        alerts.push({ id: task.id, type: "task", message: `"${task.title}" vence em breve`, priority: task.priority });
      }
    });
    setNotifications(alerts);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">

      {/* ── MOBILE HEADER ── */}
      <header className="lg:hidden fixed top-0 left-0 right-0 h-14 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 z-50 flex items-center justify-between px-4 shadow-sm">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-sm shadow-indigo-500/30">
            <Wallet className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-base text-slate-900 dark:text-white">Life Control</span>
        </Link>
        <div className="flex items-center gap-1">
          <button
            className="relative w-9 h-9 flex items-center justify-center rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            onClick={() => setShowNotifications(!showNotifications)}
          >
            <Bell className="w-4.5 h-4.5 text-slate-500" />
            {notifications.length > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
            )}
          </button>
          <button
            className="w-9 h-9 flex items-center justify-center rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="w-5 h-5 text-slate-600" /> : <Menu className="w-5 h-5 text-slate-600" />}
          </button>
        </div>
      </header>

      {/* ── MOBILE MENU OVERLAY ── */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 top-14 z-40 bg-white dark:bg-slate-900">
          <div className="p-4 pt-6 space-y-1">
            {navItems.map((item) => {
              const active = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 font-medium",
                    active
                      ? "bg-gradient-to-r from-indigo-500 to-violet-600 text-white shadow-md shadow-indigo-500/20"
                      : "text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-white"
                  )}
                >
                  <item.icon className="w-5 h-5 flex-shrink-0" />
                  <span>{item.label}</span>
                  {active && <ChevronRight className="w-4 h-4 ml-auto opacity-70" />}
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {/* ── DESKTOP SIDEBAR ── */}
      <aside className="hidden lg:flex fixed left-0 top-0 bottom-0 w-60 bg-slate-900 dark:bg-slate-950 flex-col z-30 border-r border-slate-800">
        {/* Logo */}
        <div className="px-5 py-6">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/30 flex-shrink-0">
              <Wallet className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-bold text-white text-base leading-none">Life Control</span>
              <p className="text-slate-500 text-[10px] mt-0.5">Personal Finance</p>
            </div>
          </Link>
        </div>

        {/* Nav label */}
        <p className="px-5 text-[10px] font-semibold text-slate-500 uppercase tracking-widest mb-2">Menu</p>

        {/* Nav items */}
        <nav className="flex-1 px-3 space-y-0.5">
          {navItems.map((item) => {
            const active = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  "group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200",
                  active
                    ? "bg-gradient-to-r from-indigo-500 to-violet-600 text-white shadow-md shadow-indigo-500/20"
                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
                )}
              >
                <item.icon className={cn("w-4.5 h-4.5 flex-shrink-0 transition-transform duration-200", active ? "" : "group-hover:scale-110")} />
                <span className="truncate">{item.label}</span>
                {active && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-white/60" />}
              </Link>
            );
          })}
        </nav>

        {/* Notifications button */}
        <div className="px-3 py-4 border-t border-slate-800">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:bg-slate-800 hover:text-white transition-all duration-200"
          >
            <Bell className="w-4.5 h-4.5 flex-shrink-0" />
            <span>Notificações</span>
            {notifications.length > 0 && (
              <span className="ml-auto min-w-[20px] h-5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center px-1.5">
                {notifications.length}
              </span>
            )}
          </button>
        </div>
      </aside>

      {/* ── NOTIFICATIONS PANEL ── */}
      {showNotifications && (
        <div className="fixed right-4 top-16 lg:left-64 lg:top-auto lg:bottom-16 w-80 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-100 dark:border-slate-800 z-50 overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <h3 className="font-semibold text-sm text-slate-900 dark:text-white">Notificações</h3>
            {notifications.length > 0 && (
              <span className="text-xs bg-red-50 text-red-500 px-2 py-0.5 rounded-full font-medium">{notifications.length} nova{notifications.length > 1 ? "s" : ""}</span>
            )}
          </div>
          <div className="max-h-64 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="p-6 text-center">
                <p className="text-sm text-slate-400">Tudo em dia! ✅</p>
              </div>
            ) : (
              notifications.map((notif) => (
                <div key={notif.id} className="px-4 py-3 border-b border-slate-50 dark:border-slate-800 last:border-0 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                  <div className="flex items-start gap-2.5">
                    <div className={cn("w-2 h-2 rounded-full flex-shrink-0 mt-1.5",
                      notif.priority === "alta" ? "bg-red-400" :
                      notif.priority === "media" ? "bg-amber-400" : "bg-slate-300"
                    )} />
                    <p className="text-sm text-slate-700 dark:text-slate-200">{notif.message}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ── MAIN CONTENT ── */}
      <main className="lg:ml-60 pt-14 lg:pt-0 min-h-screen">
        <div className="p-5 lg:p-8 max-w-7xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
}