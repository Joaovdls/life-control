📊 Life Control App

Aplicação web completa para gerenciamento pessoal, focada em organização financeira, produtividade e controle de objetivos.

🚀 Sobre o projeto

O Life Control é uma plataforma que centraliza diferentes áreas da vida do usuário em um único lugar:

💰 Controle financeiro (transações, cartões, contas fixas)
🎯 Definição e acompanhamento de metas
✅ Gerenciamento de tarefas
📈 Visualização de dados com gráficos

A proposta é oferecer uma experiência moderna, intuitiva e altamente interativa.

🧠 Funcionalidades

💳 Finanças

Cadastro de transações
Controle de cartões de crédito
Gerenciamento de contas fixas
Visualização de gastos

🎯 Metas

Criação de objetivos
Acompanhamento de progresso

✅ Tarefas

Criação e organização de tarefas
Interface interativa (drag and drop)

📊 Dashboard

Gráficos e indicadores
Visão geral dos dados

🛠️ Tecnologias utilizadas

Frontend
React
Vite
TailwindCSS
Radix UI
Framer Motion

Backend (leve / integrado)
Node.js
Express

Bibliotecas principais

React Query (gerenciamento de estado assíncrono)
React Hook Form + Zod (validação de formulários)
Recharts (gráficos)
Leaflet (mapas)
jsPDF + html2canvas (exportação)

📁 Estrutura do projeto

life-control/
├── entities/           # Modelos de dados (Transaction, Task, Goal, etc)
├── src/                # Código principal da aplicação
├── public/             # Arquivos estáticos
├── package.json        # Dependências e scripts
├── vite.config.js      # Configuração do Vite
└── tailwind.config.js  # Configuração do Tailwind

⚙️ Como rodar o projeto

📦 Pré-requisitos

Node.js instalado (>= 18)
npm ou yarn

🔧 Instalação
# Clone o repositório
git clone https://github.com/seu-usuario/life-control.git

# Acesse a pasta
cd life-control

# Instale as dependências
npm install

▶️ Executando
npm run dev

A aplicação estará disponível em:

http://localhost:5173

🧪 Scripts disponíveis
npm run dev        # Inicia o servidor de desenvolvimento
npm run build      # Gera build de produção
npm run preview    # Visualiza o build
npm run lint       # Verifica problemas de código
npm run lint:fix   # Corrige automaticamente

🔐 Variáveis de ambiente

Crie um arquivo .env na raiz do projeto, se necessário:

VITE_API_URL=...
STRIPE_PUBLIC_KEY=...


🎥 Demonstração

Adicione aqui o vídeo do funcionamento do app (https://drive.google.com/file/d/16n7MwYe6WtetgU5Qe_-QLCaukxrXm6Bx/view?usp=sharing)

📌 Melhorias futuras

Autenticação de usuários
Integração com banco de dados real
Notificações
Versão mobile (React Native)
Sistema multiusuário

👨‍💻 Autor

João Victor da Luz Santos

💼 Desenvolvedor Full Stack
🚀 Foco em aplicações modernas e escaláveis
📄 Licença

Este projeto está sob a licença MIT.