# App Mobile-First React com Firebase

Uma aplicação React TypeScript completa com autenticação Firebase, gerenciamento de perfil de usuário e design mobile-first com sistema de tema claro/escuro.

## 🚀 Funcionalidades

### Autenticação
- Login com email/senha
- Login com Google OAuth (popup)
- Cadastro de novos usuários
- Reset de senha
- Persistência de sessão

### Gerenciamento de Perfil
- Edição de informações pessoais
- Alteração de senha
- Sincronização com Firestore em tempo real

### **Tema (Dark/Light)**
- **Como funciona**: Sistema completo de alternância entre modo claro e escuro
- **Onde fica o toggle**: Página Perfil → seção "Aparência" → toggle "Modo escuro"
- **Como a persistência acontece**:
  - **localStorage**: Salvamento imediato para experiência fluida
  - **Firestore**: Sincronização automática com debounce para usuários logados
- **Critérios de aceite**:
  - ✅ Toggle alterna tema instantaneamente
  - ✅ Recarregar página mantém preferência
  - ✅ Usuários logados têm tema sincronizado no Firestore
  - ✅ Interface acessível com ARIA labels

### Design Mobile-First
- Interface otimizada para mobile
- Navigation tabs fixas na parte inferior
- Layout responsivo que funciona em desktop
- Interface em português brasileiro (100% localizada)

## 🧪 Testes

### Como rodar os testes

```bash
# Instalar dependências
npm install

# Executar todos os testes unitários
npm run test:run

# Executar testes com interface
npm run test:ui

# Executar testes específicos do tema
npx vitest run tests/unit/theme/ThemeProvider.test.tsx
npx vitest run tests/unit/components/ProfilePage.theme.test.tsx
```

### Cobertura de Testes
- **Global**: ≥ 80% de cobertura (linhas, funções, branches)
- **ThemeProvider**: ≥ 95% de cobertura especializada
- **Testes E2E**: Playwright para validação cross-browser
- **Mocks**: Firebase, localStorage e DOM completos

## 🛠 Stack Tecnológica

- **Frontend**: React 18 + TypeScript + Vite
- **Estilização**: Tailwind CSS + shadcn/ui
- **Autenticação**: Firebase Authentication
- **Banco de dados**: Firestore (NoSQL)
- **Roteamento**: Wouter (lightweight)
- **Estado**: TanStack Query + React hooks
- **Testes**: Vitest + React Testing Library + Playwright
- **Build**: ESBuild + Vite

## 🏗 Arquitetura

### Estrutura de Pastas
```
client/
├── src/
│   ├── components/     # Componentes reutilizáveis
│   ├── hooks/          # Custom hooks
│   ├── pages/          # Páginas da aplicação
│   ├── services/       # Integração Firebase
│   ├── theme/          # Sistema de tema
│   └── test/           # Setup de testes
tests/
├── e2e/               # Testes end-to-end
├── unit/              # Testes unitários
└── setup/             # Configurações de teste
```

### Fluxo de Tema
```
UI (toggle) → ThemeProvider → localStorage → class="dark" → (debounce) → Firestore users/{uid}.theme
```

## 🚀 Desenvolvimento

```bash
# Instalar dependências
npm install

# Rodar em desenvolvimento
npm run dev

# Build para produção
npm run build

# Verificar texto em inglês (deve ser 0)
npm run check:i18n
```

## 🔧 Configuração Firebase

1. Crie um projeto no [Firebase Console](https://console.firebase.google.com/)
2. Configure Authentication (Email/Password + Google)
3. Configure Firestore Database
4. Adicione as chaves no ambiente:
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_APP_ID`
   - `VITE_FIREBASE_PROJECT_ID`

## 📱 Interface

- **Modo claro**: Design limpo com tons claros
- **Modo escuro**: Interface escura para baixa luminosidade
- **Acessibilidade**: ARIA labels, navegação por teclado
- **Responsivo**: Funciona perfeitamente em mobile e desktop
- **Performance**: Transições suaves, sem flickering

---

**Desenvolvido com foco em qualidade, acessibilidade e experiência do usuário.** 🎨