

function getCollection(name) {
  const data = localStorage.getItem(`fincontrol_${name}`);
  return data ? JSON.parse(data) : [];
}

function saveCollection(name, items) {
  localStorage.setItem(`fincontrol_${name}`, JSON.stringify(items));
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function createEntity(collectionName) {
  return {
    list(sortKey = "-created_date", limit = 100) {
      let items = getCollection(collectionName);
      if (sortKey) {
        const desc = sortKey.startsWith("-");
        const key = sortKey.replace("-", "");
        items = [...items].sort((a, b) => {
          if (a[key] < b[key]) return desc ? 1 : -1;
          if (a[key] > b[key]) return desc ? -1 : 1;
          return 0;
        });
      }
      return Promise.resolve(items.slice(0, limit));
    },

    filter(query, sortKey = "-created_date", limit = 100) {
      let items = getCollection(collectionName);
      items = items.filter((item) =>
        Object.entries(query).every(([k, v]) => item[k] === v)
      );
      if (sortKey) {
        const desc = sortKey.startsWith("-");
        const key = sortKey.replace("-", "");
        items = [...items].sort((a, b) => {
          if (a[key] < b[key]) return desc ? 1 : -1;
          if (a[key] > b[key]) return desc ? -1 : 1;
          return 0;
        });
      }
      return Promise.resolve(items.slice(0, limit));
    },

    create(data) {
      const items = getCollection(collectionName);
      const newItem = {
        ...data,
        id: generateId(),
        created_date: new Date().toISOString(),
        updated_date: new Date().toISOString(),
      };
      items.push(newItem);
      saveCollection(collectionName, items);
      return Promise.resolve(newItem);
    },

    update(id, data) {
      const items = getCollection(collectionName);
      const index = items.findIndex((i) => i.id === id);
      if (index !== -1) {
        items[index] = { ...items[index], ...data, updated_date: new Date().toISOString() };
        saveCollection(collectionName, items);
        return Promise.resolve(items[index]);
      }
      return Promise.reject(new Error("Item not found"));
    },

    delete(id) {
      const items = getCollection(collectionName);
      const filtered = items.filter((i) => i.id !== id);
      saveCollection(collectionName, filtered);
      return Promise.resolve();
    },
  };
}

// Seed data inicial se não existir
function seedData() {
  if (!localStorage.getItem("fincontrol_Task")) {
    const tasks = [
      { id: "1", title: "Pagar conta de luz", priority: "alta", deadline: "2026-03-30", completed: false, created_date: new Date().toISOString() },
      { id: "2", title: "Pagar aluguel", priority: "alta", deadline: "2026-04-05", completed: false, created_date: new Date().toISOString() },
      { id: "3", title: "Renovar seguro do carro", priority: "media", deadline: "2026-04-15", completed: false, created_date: new Date().toISOString() },
      { id: "4", title: "Pagar fatura do cartão", priority: "alta", deadline: "2026-03-28", completed: true, created_date: new Date().toISOString() },
    ];
    saveCollection("Task", tasks);
  }

  if (!localStorage.getItem("fincontrol_Transaction")) {
    const transactions = [
      { id: "1", type: "entrada", amount: 5500, category: "salário", description: "Salário mensal", date: "2026-03-01", created_date: new Date().toISOString() },
      { id: "2", type: "entrada", amount: 1200, category: "freelance", description: "Projeto website", date: "2026-03-10", created_date: new Date().toISOString() },
      { id: "3", type: "saida", amount: 1200, category: "moradia", description: "Aluguel", date: "2026-03-05", created_date: new Date().toISOString() },
      { id: "4", type: "saida", amount: 450, category: "alimentação", description: "Supermercado", date: "2026-03-08", created_date: new Date().toISOString() },
      { id: "5", type: "saida", amount: 150, category: "transporte", description: "Combustível", date: "2026-03-12", created_date: new Date().toISOString() },
      { id: "6", type: "saida", amount: 200, category: "contas", description: "Conta de luz", date: "2026-03-15", created_date: new Date().toISOString() },
      { id: "7", type: "entrada", amount: 350, category: "investimentos", description: "Dividendos", date: "2026-03-20", created_date: new Date().toISOString() },
      { id: "8", type: "saida", amount: 300, category: "saúde", description: "Farmácia e consulta", date: "2026-03-18", created_date: new Date().toISOString() },
    ];
    saveCollection("Transaction", transactions);
  }

  if (!localStorage.getItem("fincontrol_Goal")) {
    const goals = [
      { id: "1", title: "Fundo de emergência", target: 10000, current: 4500, deadline: "2026-12-31", created_date: new Date().toISOString() },
      { id: "2", title: "Viagem de férias", target: 5000, current: 1800, deadline: "2026-07-01", created_date: new Date().toISOString() },
      { id: "3", title: "Notebook novo", target: 3500, current: 3200, deadline: "2026-04-30", created_date: new Date().toISOString() },
    ];
    saveCollection("Goal", goals);
  }

  if (!localStorage.getItem("fincontrol_FixedBill")) {
    const bills = [
      { id: "1", name: "Aluguel", amount: 1200, due_day: 5, category: "moradia", active: true, notes: "", created_date: new Date().toISOString() },
      { id: "2", name: "Internet", amount: 120, due_day: 10, category: "contas", active: true, notes: "Fibra 300mb", created_date: new Date().toISOString() },
      { id: "3", name: "Plano de saúde", amount: 450, due_day: 15, category: "saúde", active: true, notes: "", created_date: new Date().toISOString() },
      { id: "4", name: "Academia", amount: 90, due_day: 1, category: "saúde", active: true, notes: "", created_date: new Date().toISOString() },
      { id: "5", name: "Streaming", amount: 55, due_day: 20, category: "lazer", active: false, notes: "Netflix + Spotify", created_date: new Date().toISOString() },
    ];
    saveCollection("FixedBill", bills);
  }
}

seedData();

export const storage = {
  entities: {
    Task: createEntity("Task"),
    Transaction: createEntity("Transaction"),
    Goal: createEntity("Goal"),
    FixedBill: createEntity("FixedBill"),
    CreditCard: createEntity("CreditCard"),
  },
};