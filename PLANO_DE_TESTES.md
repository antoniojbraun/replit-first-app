# 🧪 Plano de Testes - Aplicação React + Firebase

## 📊 Relatório de Análise das Funcionalidades

### ✅ Funcionalidades Implementadas

**Autenticação:**
- ✅ Cadastro por e-mail/senha com validação
- ✅ Login por e-mail/senha  
- ✅ Login com Google (popup) configurado
- ✅ Logout com feedback visual
- ✅ Reset de senha por e-mail
- ✅ Alteração de senha logado (com reauth quando necessário)
- ✅ Persistência de sessão (browserLocalPersistence)
- ✅ Detecção de tipo de provedor para exclusão de conta

**Perfil do Usuário:**
- ✅ Tela de perfil com e-mail read-only
- ✅ Edição de nome e telefone (salvos no Firestore)
- ✅ Status de perfil completo/incompleto
- ✅ Campo updatedAt automático
- ✅ Persistência com merge=true (não sobrescreve no login)
- ✅ Exclusão de conta com reautenticação inteligente

**Interface e Navegação:**
- ✅ Layout mobile-first responsivo
- ✅ Bottom tabs (Home, Perfil, Ajuda)
- ✅ Rotas protegidas (/profile)
- ✅ Interface 100% em português (pt-BR)
- ✅ Sistema de i18n centralizado
- ✅ Dark mode funcional
- ✅ Toast notifications para feedback

**Integrações e Dados:**
- ✅ Firebase Auth configurado com domínios autorizados
- ✅ Firestore com coleta users/{uid}
- ✅ Real-time listeners para sincronização
- ✅ TanStack Query para gerenciamento de estado
- ✅ Wouter para roteamento

### ⚠️ Pontos de Atenção e Riscos

**P1 - Críticos:**
1. **Teste de Persistência Real**: Reauth após mudança de senha
2. **Domínios Autorizados**: Login Google em produção vs desenvolvimento
3. **Race Conditions**: Loading states durante mudanças de rota
4. **Merge Conflicts**: Múltiplas abas editando perfil simultaneamente

**P2 - Altos:**
1. **Error Boundaries**: Falhas do Firebase não crasham a app
2. **Offline Handling**: Comportamento sem conectividade
3. **Validação Robusta**: Telefone, nome, e-mail em formatos diversos
4. **Memory Leaks**: Listeners do Firestore não limpos

**P3 - Médios:**
1. **Performance**: Bundle size e lazy loading
2. **SEO**: Meta tags e crawling
3. **Analytics**: Rastreamento de eventos
4. **Accessibility**: NVDA/JAWS compatibility

### 🔄 Diagrama de Fluxos Críticos

```
SIGNUP FLOW:
Email/Password → createUser → ensureUserDocOnSignUp → /profile
Google OAuth  → signInWithPopup → ensureUserDocOnSignUp → /profile

LOGIN FLOW:
Email/Password → signIn → AuthGate → ProtectedRoute → /profile  
Google OAuth  → signInWithPopup → AuthGate → ProtectedRoute → /profile
Estado Loading → Spinner (não redireciona)

PROFILE FLOW:
/profile → ProtectedRoute → ProfilePage → Real-time userDoc → UI Update
Editar → saveUserProfile(merge:true) → updatedAt → toast success
Reload → getUserDoc → campos persistidos

LOGOUT FLOW:
signOutUser → authState=null → ProtectedRoute redirect → /login

PASSWORD FLOW:
updatePassword → requires-recent-login → toast "saia e entre novamente"
sendPasswordReset → email sent → toast confirmation
```

---

## 🎯 Escopo e Estratégia de Testes

### ✅ No Escopo
- **Funcionalidades Core**: Auth, perfil, navegação, i18n
- **Cenários Críticos**: Login, persistência, reauth, validações
- **Cross-browser**: Chrome, Firefox, Safari, Edge
- **Responsividade**: Mobile (320px+), tablet, desktop
- **Performance**: Loading states, error states
- **Acessibilidade**: Navegação por teclado, screen readers

### ❌ Fora do Escopo
- **Infraestrutura Firebase**: Uptime, latência, billing
- **Terceiros**: Análise profunda do comportamento do Google OAuth
- **SEO Avançado**: Crawling, indexação
- **Logs de Auditoria**: Implementação de auditoria completa

### 🔢 Priorização

**P1 - CRÍTICA (100% testada)**
- Signup, login, logout, auth persistence
- Perfil read/write, merge behavior, updatedAt
- Rotas protegidas, loading states

**P2 - ALTA (≥90% cobertura)**
- Password reset, password change, reauth flows  
- Mensagens de erro, validações, i18n
- Bottom navigation, responsive design

**P3 - MÉDIA (≥80% cobertura)**
- Dark mode, accessibility
- Edge cases, error boundaries
- Performance, bundle analysis

---

## 🎛️ Ambientes de Teste

### 🏠 Local Development
```bash
# Firebase Emulators
firebase emulators:start

# Portas padrão:
# Auth Emulator: localhost:9099
# Firestore: localhost:8080
# UI: localhost:4000
```

### 🔧 Scripts npm
```json
{
  "scripts": {
    "emulators": "firebase emulators:start",
    "test:unit": "vitest run --coverage",
    "test:e2e": "playwright test",
    "test:all": "npm-run-all -p emulators -s wait-on -s test:e2e",
    "test:watch": "vitest",
    "check:i18n": "node scripts/check-english.js"
  }
}
```

### 📦 Setup Inicial
```bash
npm install -D vitest @vitejs/plugin-react 
npm install -D @testing-library/react @testing-library/jest-dom
npm install -D playwright @playwright/test
npm install -D firebase-tools
npm install -D wait-on npm-run-all
```

---

## 📋 Dados de Teste

### 👤 Usuários de Teste
```javascript
const testUsers = {
  valid: {
    email: "teste@exemplo.com",
    password: "123456",
    name: "João Silva", 
    phone: "+55 11 99999-9999"
  },
  edge: {
    email: "MAIUSCULO@EXEMPLO.COM",
    password: "SenhaForte123!@#",
    name: "José da Silva-Santos Jr.",
    phone: "(11) 9 8765-4321"
  },
  google: {
    email: "usuario@gmail.com",
    provider: "google.com"
  }
};

const invalidData = {
  emails: ["", "invalido", "@gmail.com", "test@"],
  passwords: ["", "123", "12345"],
  phones: ["abc", "123", "+55 11"],
  names: ["", "a".repeat(101)]
};
```

### 🌐 Cenários de Rede
- ✅ Conectado (latência normal)
- ⚠️ Conectividade lenta (3G)
- ❌ Offline completo
- 🔄 Intermitente (conecta/desconecta)

---

## 🧪 Casos de Teste Detalhados

### 🔐 AUTH - Autenticação

#### TC-AUTH-001: Cadastro Básico (P1)
**Objetivo:** Validar cadastro por email/senha e criação de documento no Firestore  
**Pré-condições:** App iniciada, emulators running  
**Dados:** email: "test@exemplo.com", senha: "123456"  

**Passos:**
1. Navegar para /signup
2. Preencher email e senha válidos
3. Clicar em "Criar conta"
4. Aguardar redirecionamento

**Resultado Esperado:**
- ✅ Toast "Criando conta..."
- ✅ Redirecionamento para /profile
- ✅ Firestore: documento em users/{uid} com email correto
- ✅ Auth: user.uid salvo corretamente
- ✅ UI: nome vazio, email preenchido, status incompleto

**Severidade:** P1  
**Tags:** integration, firebase, auth  
**Data-testids:** `input-email`, `input-password`, `button-signup`

---

#### TC-AUTH-002: Login com Persistência (P1)
**Objetivo:** Login mantém sessão após reload  
**Pré-condições:** Usuário já cadastrado  

**Passos:**
1. Fazer login com email/senha
2. Aguardar redirecionamento para /profile  
3. Recarregar página (F5)
4. Aguardar carregamento

**Resultado Esperado:**
- ✅ Após reload, usuário continua logado
- ✅ Permanece em /profile (não redireciona para /login)
- ✅ AuthGate resolve o user sem mostrar loading prolongado
- ✅ Dados do perfil carregam corretamente

**Severidade:** P1  
**Tags:** integration, persistence, auth

---

#### TC-AUTH-003: Google OAuth Domínio Autorizado (P1)
**Objetivo:** Login Google com domínio correto não falha  
**Pré-condições:** Firebase Console com domínios autorizados  

**Passos:**
1. Ir para /login
2. Clicar "Entrar com Google" 
3. Popup abre, escolher conta Google
4. Autorizar app

**Resultado Esperado:**
- ✅ Popup não é bloqueado
- ✅ Não há erro "auth/unauthorized-domain"
- ✅ Login realizado com sucesso
- ✅ Documento criado/não sobrescrito no Firestore
- ✅ Redirecionamento para /profile

**Severidade:** P1  
**Tags:** e2e, google-oauth, popup  
**Data-testids:** `button-google-signin`

---

#### TC-AUTH-004: Reset de Senha (P2)
**Objetivo:** Envio de email de reset funciona  

**Passos:**
1. Ir para /login
2. Clicar "Esqueci minha senha"
3. Digitar email válido de usuário existente
4. Clicar "Enviar"

**Resultado Esperado:**
- ✅ Toast: "Redefinição de senha enviada"
- ✅ Emulator mostra email enviado nos logs
- ✅ Mensagem em português

**Severidade:** P2  
**Tags:** unit, email, auth  
**Data-testids:** `link-forgot-password`, `input-reset-email`

---

#### TC-AUTH-005: Alterar Senha - Reauth Necessária (P1) 
**Objetivo:** Mudança de senha exige reauth quando necessário  

**Pré-condições:** Usuário logado há mais de 5 minutos  

**Passos:**
1. Ir para /profile
2. Expandir seção "Alterar senha"
3. Digitar nova senha
4. Confirmar nova senha
5. Clicar "Atualizar senha"

**Resultado Esperado:**
- ✅ Toast error: "Por favor, saia da conta e entre novamente, depois tente alterar sua senha"
- ✅ Senha NÃO é alterada
- ✅ Campos ficam limpos
- ✅ Mensagem em português

**Severidade:** P1  
**Tags:** integration, security, reauth  
**Data-testids:** `input-new-password`, `button-update-password`

---

### 👤 PERFIL - Gerenciamento do Usuário

#### TC-PROF-001: Salvar Perfil com Merge (P1)
**Objetivo:** Edições salvam com merge=true e updatedAt  
**Pré-condições:** Usuário logado, doc existente no Firestore  

**Passos:**
1. Ir para /profile  
2. Alterar nome para "João Silva"
3. Alterar telefone para "+55 11 99999-9999"
4. Clicar "Salvar alterações"
5. Aguardar toast de sucesso

**Resultado Esperado:**
- ✅ Toast: "Perfil atualizado com sucesso"  
- ✅ Firestore: setDoc({merge: true}) usado
- ✅ Firestore: updatedAt atualizado para timestamp atual
- ✅ Firestore: email permanece inalterado
- ✅ UI: status muda para "Perfil completo"

**Severidade:** P1  
**Tags:** integration, firestore, merge  
**Data-testids:** `input-name`, `input-phone`, `button-save-profile`

---

#### TC-PROF-002: Persistência Real Após Reload (P1)
**Objetivo:** Dados alterados persistem através de reload e re-login  

**Passos:**
1. Alterar nome e telefone conforme TC-PROF-001
2. Recarregar página (F5)
3. Verificar se dados permanecem
4. Fazer logout 
5. Fazer login novamente
6. Ir para /profile

**Resultado Esperado:**
- ✅ Após reload: nome e telefone permanecem
- ✅ Após re-login: nome e telefone permanecem  
- ✅ updatedAt não muda no re-login
- ✅ Status "Perfil completo" mantido

**Severidade:** P1  
**Tags:** integration, persistence, reload

---

#### TC-PROF-003: Login Não Sobrescreve Dados (P1)
**Objetivo:** Re-login não recria documento com valores default  

**Pré-condições:** Usuário com perfil completo já salvo

**Passos:**
1. Usuário logado, perfil preenchido
2. Fazer logout
3. Fazer login novamente
4. Ir para /profile

**Resultado Esperado:**
- ✅ ensureUserDocOnSignUp vê que doc exists() e não cria novo
- ✅ Nome e telefone permanecem preenchidos
- ✅ updatedAt não é alterado
- ✅ Console log: "doc already exists, skipping creation"

**Severidade:** P1  
**Tags:** integration, firestore, login-flow

---

### 🛣️ ROTAS & NAVEGAÇÃO

#### TC-ROUTE-001: Proteção de Rota /profile (P1)
**Objetivo:** /profile bloqueia usuários não autenticados  

**Passos:**
1. Garantir logout completo
2. Navegar diretamente para /profile
3. Aguardar verificação de auth

**Resultado Esperado:**
- ✅ Redirecionamento automático para /login
- ✅ Durante loading: spinner visível, sem redirect prematuro
- ✅ URL muda para /login
- ✅ ProtectedRoute não renderiza conteúdo do ProfilePage

**Severidade:** P1  
**Tags:** integration, route-protection, auth  
**Data-testids:** `protected-route-spinner`

---

#### TC-NAV-001: Bottom Tabs Estado Ativo (P2)
**Objetivo:** Bottom tabs mostram estado correto e navegam  

**Passos:**
1. Estar logado, ir para /profile
2. Clicar tab "Home"
3. Clicar tab "Ajuda" 
4. Clicar tab "Perfil"

**Resultado Esperado:**
- ✅ Tab ativo tem classe visual diferenciada
- ✅ Cada clique navega para rota correta
- ✅ URL muda (/home, /help, /profile)
- ✅ Tab "Perfil" é protegida (só aparece se logado)

**Severidade:** P2  
**Tags:** unit, navigation, responsive  
**Data-testids:** `tab-home`, `tab-profile`, `tab-help`

---

### 🎨 UI/UX & INTERNACIONALIZAÇÃO

#### TC-UI-001: Mensagens em Português (P2)
**Objetivo:** Todas as mensagens de erro Firebase em pt-BR  

**Passos:**
1. Tentar login com email/senha incorretos
2. Tentar cadastro com senha muito fraca
3. Tentar login com muitas tentativas (rate limit)
4. Executar `npm run check:i18n`

**Resultado Esperado:**
- ✅ "E-mail ou senha incorretos"
- ✅ "A senha deve ter pelo menos 6 caracteres"
- ✅ "Muitas tentativas. Tente novamente mais tarde"
- ✅ Script check:i18n retorna 0 textos inglês

**Severidade:** P2  
**Tags:** unit, i18n, error-mapping

---

#### TC-UI-002: Dark Mode Classes (P3)
**Objetivo:** Dark mode aplica estilos corretos  

**Passos:**
1. Verificar se há toggle de dark mode implementado
2. Se não houver, testar manualmente alterando classe `dark` no `<html>`
3. Verificar aplicação de classes dark: nos elementos

**Resultado Esperado:**
- ✅ Classe `dark` no documentElement altera cores
- ✅ Texto permanece legível em ambos os temas
- ✅ Botões, inputs, cards seguem o tema
- ✅ Contraste adequado (WCAG AA)

**Severidade:** P3  
**Tags:** unit, styling, accessibility

---

### ♿ ACESSIBILIDADE & SEMÂNTICA

#### TC-A11Y-001: Navegação por Teclado (P2)
**Objetivo:** App navegável por teclado sem mouse  

**Passos:**
1. Usar apenas Tab, Shift+Tab, Enter, Escape
2. Navegar por formulário de login
3. Usar bottom tabs
4. Abrir/fechar modais

**Resultado Esperado:**
- ✅ Foco visível em todos elementos interativos
- ✅ Tab order lógica (top-to-bottom, left-to-right)
- ✅ Enter ativa botões e links
- ✅ Escape fecha modais
- ✅ Focus trap em modais/dialogs

**Severidade:** P2  
**Tags:** e2e, accessibility, keyboard  

---

#### TC-A11Y-002: Screen Reader Labels (P2)
**Objetivo:** Labels associadas e aria-live para feedbacks  

**Passos:**
1. Inspecionar forms para `<label for="id">` ou `aria-label`
2. Verificar toast/mensagens têm `aria-live="polite"`
3. Verificar botões têm texto ou `aria-label` descritivo

**Resultado Esperado:**
- ✅ Todos inputs têm labels associadas
- ✅ Mensagens dinâmicas anunciam para screen reader
- ✅ Botões de ícone têm texto alternativo
- ✅ Status do perfil é anunciado ("Perfil completo/incompleto")

**Severidade:** P2  
**Tags:** unit, accessibility, aria

---

## 🤖 Estratégia de Automação 

### 🧪 Unit Tests (Vitest + Testing Library)
```javascript
// tests/auth.test.ts
describe('Auth Service', () => {
  test('signUp cria usuário e documento Firestore', async () => {
    // Mock Firebase 
    const mockUser = { uid: 'test-uid', email: 'test@example.com' };
    mockCreateUserWithEmailAndPassword.mockResolvedValue({ user: mockUser });
    
    const result = await signUp('test@example.com', '123456');
    
    expect(result).toEqual(mockUser);
    expect(mockEnsureUserDoc).toHaveBeenCalledWith('test-uid', 'test@example.com');
  });
  
  test('mapAuthErrorToMessage retorna português', () => {
    expect(mapAuthErrorToMessage('auth/wrong-password'))
      .toBe('E-mail ou senha incorretos');
  });
});
```

### 🎭 E2E Tests (Playwright)
```javascript
// tests/auth.e2e.ts  
test('signup flow completo', async ({ page }) => {
  await page.goto('/signup');
  
  await page.getByTestId('input-email').fill('test@exemplo.com');
  await page.getByTestId('input-password').fill('123456');
  await page.getByTestId('button-signup').click();
  
  await expect(page).toHaveURL('/profile');
  await expect(page.getByText('Perfil incompleto')).toBeVisible();
});

test('persistência após reload', async ({ page }) => {
  // Login primeiro
  await loginUser(page, 'test@exemplo.com', '123456');
  
  // Recarregar
  await page.reload();
  await page.waitForLoadState('networkidle');
  
  // Ainda logado
  await expect(page).toHaveURL('/profile');
  await expect(page.getByText('test@exemplo.com')).toBeVisible();
});
```

### 🎯 Cobertura Alvo
- **Global:** ≥80%
- **Services (auth.ts, users.ts):** ≥90%  
- **Critical paths (signup, login, save profile):** 100%
- **Error handlers:** ≥85%

---

## 🚀 Pipeline CI/CD

### 📋 GitHub Actions Exemplo
```yaml
# .github/workflows/test.yml
name: Test Suite

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    
    services:
      firebase-emulator:
        image: nodejs:18
        options: --health-cmd="curl -f http://localhost:9099" --health-interval=30s
        
    steps:
    - uses: actions/checkout@v3
    - uses: actions/setup-node@v3
      with:
        node-version: 18
        cache: npm
        
    - run: npm ci
    
    - name: Start Firebase Emulators
      run: |
        npm install -g firebase-tools
        firebase emulators:start --only auth,firestore &
        npx wait-on http://localhost:9099
        
    - name: Run unit tests  
      run: npm run test:unit
      
    - name: Run E2E tests
      run: npm run test:e2e
      
    - name: Check i18n
      run: npm run check:i18n
      
    - name: Coverage Report
      uses: codecov/codecov-action@v3
      with:
        files: ./coverage/lcov.info
```

### 📊 Quality Gates
- ✅ Todos os testes passam
- ✅ Cobertura ≥80% global
- ✅ Zero textos em inglês (check:i18n)
- ✅ Lint sem erros
- ✅ TypeScript sem erros

---

## 📋 Matriz de Rastreabilidade

| Requisito Funcional | Casos de Teste Relacionados | Prioridade |
|---|---|---|
| **RF001** - Cadastro email/senha | TC-AUTH-001 | P1 |
| **RF002** - Login email/senha | TC-AUTH-002 | P1 |  
| **RF003** - Login Google OAuth | TC-AUTH-003 | P1 |
| **RF004** - Reset de senha | TC-AUTH-004 | P2 |
| **RF005** - Alterar senha logado | TC-AUTH-005 | P1 |
| **RF006** - Logout | TC-AUTH-006 | P1 |
| **RF007** - Persistência sessão | TC-AUTH-002 | P1 |
| **RF008** - Salvar perfil | TC-PROF-001, TC-PROF-002 | P1 |
| **RF009** - Não sobrescrever perfil | TC-PROF-003 | P1 |
| **RF010** - Rotas protegidas | TC-ROUTE-001 | P1 |
| **RF011** - Interface pt-BR | TC-UI-001 | P2 |
| **RF012** - Bottom navigation | TC-NAV-001 | P2 |
| **RF013** - Dark mode | TC-UI-002 | P3 |
| **RF014** - Acessibilidade | TC-A11Y-001, TC-A11Y-002 | P2 |

---

## 🏁 Critérios de Aceite

### ✅ Release Ready Quando:

**🔐 Autenticação (100% P1):**
- [ ] Signup cria user + documento Firestore corretamente
- [ ] Login persiste através de reloads
- [ ] Google OAuth funciona sem erros de domínio
- [ ] Logout limpa estado completamente
- [ ] Senha update com reauth quando necessário

**👤 Perfil (100% P1):**
- [ ] Merge true preserva dados existentes
- [ ] updatedAt atualiza automaticamente
- [ ] Re-login não sobrescreve perfil personalizado
- [ ] Validações de nome/telefone funcionam

**🛣️ Navegação (90% P1/P2):**
- [ ] /profile protegida corretamente  
- [ ] Loading states não causam redirects prematuros
- [ ] Bottom tabs navegam e mostram estado ativo

**🎨 UX (85% P2):**
- [ ] Todas mensagens em português
- [ ] Toast feedbacks em operações críticas
- [ ] Dark mode sem quebras visuais

**♿ Acessibilidade (80% P2):**
- [ ] Navegação completa por teclado
- [ ] Labels associadas aos inputs
- [ ] Mensagens dinâmicas com aria-live

---

## 🐛 Template de Bug Report

```markdown
## 🐛 Bug Report

**ID Caso de Teste:** TC-AUTH-001 (se aplicável)  
**Severidade:** P1/P2/P3

### 📋 Passos para Reproduzir
1. 
2.
3.

### ✅ Resultado Esperado  


### ❌ Resultado Obtido


### 📸 Screenshots/Logs
```
[Cole prints ou logs do console]
```

### 🌍 Ambiente  
- **Browser:** Chrome 118 / Firefox 119 / Safari 16
- **OS:** Windows 11 / macOS 13 / Ubuntu 22  
- **Viewport:** Desktop 1920x1080 / Mobile 375x667
- **Firebase:** Emulator / Production

### 🔍 Informações Adicionais
- [ ] Reproduzível em incógnito
- [ ] Reproduzível em outro browser  
- [ ] Ocorre apenas em mobile/desktop
- [ ] Relacionado à conectividade
```

---

## 📁 Estrutura de Testes Sugerida

```
tests/
├── unit/
│   ├── services/
│   │   ├── auth.test.ts
│   │   ├── users.test.ts  
│   │   └── authHelpers.test.ts
│   ├── utils/
│   │   ├── authErrors.test.ts
│   │   └── mapAuthError.test.ts
│   └── components/
│       ├── ProtectedRoute.test.tsx
│       └── BottomTabs.test.tsx
├── integration/
│   ├── auth-flow.test.ts
│   ├── profile-flow.test.ts
│   └── navigation.test.ts
├── e2e/
│   ├── signup.spec.ts
│   ├── login.spec.ts  
│   ├── profile.spec.ts
│   └── responsive.spec.ts
├── fixtures/
│   ├── users.json
│   └── test-data.ts
└── setup/
    ├── vitest.config.ts
    ├── playwright.config.ts
    └── firebase-emulator.ts
```

---

## 🚀 Próximos Passos

### 📅 Cronograma Sugerido

**Semana 1-2: Setup & Infraestrutura**
- [ ] Configurar Vitest + Testing Library
- [ ] Configurar Playwright  
- [ ] Configurar Firebase Emulators
- [ ] Scripts npm e CI pipeline

**Semana 3-4: Testes P1 (Críticos)**
- [ ] Implementar todos os TC-AUTH (1-6)
- [ ] Implementar todos os TC-PROF (1-3)  
- [ ] Implementar TC-ROUTE-001
- [ ] Cobertura ≥90% em serviços críticos

**Semana 5-6: Testes P2 (Altos)**  
- [ ] TC-UI-001 (i18n)
- [ ] TC-NAV-001 (navegação)
- [ ] TC-A11Y (acessibilidade)
- [ ] Testes de validação e error handling

**Semana 7: Polimento & P3**
- [ ] TC-UI-002 (dark mode)
- [ ] Testes de performance
- [ ] Documentação final
- [ ] Review e refinamento

### 🎯 Entregáveis Esperados

1. **✅ Suite de testes completa** com todos os TCs implementados
2. **📊 Relatório de cobertura** atingindo metas definidas  
3. **🚀 Pipeline CI/CD** funcionando com quality gates
4. **📚 Documentação** de como executar testes localmente
5. **🐛 Lista de bugs** encontrados durante implementação
6. **🔧 Patches/PRs** para melhorar testabilidade do código

---

**📝 Plano criado em:** {{ new Date().toLocaleDateString('pt-BR') }}  
**📧 Contato:** Equipe de QA  
**🔄 Versão:** 1.0  
**📊 Status:** Aguardando aprovação e início da implementação