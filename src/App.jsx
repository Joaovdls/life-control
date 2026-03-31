import { Toaster } from "@/components/ui/toaster"
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Tasks from './pages/Tasks';
import Transactions from './pages/Transactions';
import Goals from './pages/Goals';
import FixedBills from './pages/FixedBills';
import Reports from './pages/Reports';
import FinCalendar from './pages/FinCalendar';
import CreditCards from './pages/CreditCards';
import Currencies from './pages/Currencies';

function App() {
  return (
    <Router>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/tarefas" element={<Tasks />} />
          <Route path="/transacoes" element={<Transactions />} />
          <Route path="/contas-fixas" element={<FixedBills />} />
          <Route path="/cartoes" element={<CreditCards />} />
          <Route path="/relatorios" element={<Reports />} />
          <Route path="/calendario" element={<FinCalendar />} />
          <Route path="/moedas" element={<Currencies />} />
          <Route path="/metas" element={<Goals />} />
          <Route path="*" element={<PageNotFound />} />
        </Route>
      </Routes>
      <Toaster />
    </Router>
  )
}

export default App