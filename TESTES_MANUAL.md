# 🧪 Guia de Execução de Testes

## 🚀 Execução Rápida

### Testes Unitários
```bash
# Executar todos os testes unitários
npm run test:unit

# Ou usando o script rápido
node scripts/quick-test.js unit

# Modo watch (desenvolvimento)
node scripts/quick-test.js watch
```

### Testes E2E  
```bash
# Executar testes end-to-end
npm run test:e2e

# Ou usando o script rápido
node scripts/quick-test.js e2e
```

### Cobertura de Código
```bash
# Testes com relatório de cobertura
node scripts/quick-test.js coverage

# Ver relatório: coverage/lcov-report/index.html
```

### Verificações de Qualidade
```bash
# TypeScript + i18n
node scripts/quick-test.js lint

# Apenas i18n (zero inglês)
npm run check:i18n
```

## 🔧 Setup Inicial (Primeira Execução)

1. **Instalar Firebase CLI** (se não tiver):
```bash
npm install -g firebase-tools
```

2. **Instalar browsers do Playwright**:
```bash
npx playwright install
```

3. **Executar suite completa**:
```bash
# Script automatizado completo
./scripts/run-tests.sh

# Ou passo a passo:
firebase emulators:start --only auth,firestore &
npm run test:unit
npm run dev &
npm run test:e2e
```

## 📋 Casos de Teste Implementados

### ✅ Testes Unitários
- **Auth Service** (TC-AUTH-001, TC-AUTH-002)
  - `tests/unit/services/auth.test.ts`
  - Signup, login, logout functions
  
- **Users Service** (TC-PROF-001, TC-PROF-003)  
  - `tests/unit/services/users.test.ts`
  - Create user doc, save profile, merge behavior

- **Error Mapping** (TC-UI-001)
  - `tests/unit/utils/authErrors.test.ts`
  - Firebase errors → Portuguese messages

- **Protected Routes** (TC-ROUTE-001)
  - `tests/unit/components/ProtectedRoute.test.tsx`
  - Redirect logic, loading states

### ✅ Testes E2E
- **Signup Flow** (TC-AUTH-001, TC-AUTH-002)
  - `tests/e2e/auth-signup.spec.ts`
  - Complete signup, persistence, route protection

- **Profile Management** (TC-PROF-001, TC-PROF-002)
  - `tests/e2e/profile-flow.spec.ts`
  - Save profile, reload persistence, password change

- **Navigation** (TC-NAV-001)
  - `tests/e2e/navigation.spec.ts`
  - Bottom tabs, responsive behavior

- **i18n Validation** (TC-UI-001, TC-I18N-001)
  - `tests/e2e/i18n.spec.ts`
  - Zero English text validation

## 🎯 Executar Casos Específicos

### Por Nome do Teste
```bash
# Teste específico
node scripts/quick-test.js unit "TC-AUTH-001"
node scripts/quick-test.js e2e "Signup Flow"

# Arquivo específico
npx vitest run tests/unit/services/auth.test.ts
npx playwright test tests/e2e/auth-signup.spec.ts
```

### Por Prioridade
```bash
# Apenas testes P1 (críticos)
npx playwright test --grep "TC-AUTH|TC-PROF|TC-ROUTE"

# Apenas testes de Auth
npx vitest run --testNamePattern "Auth Service"
```

## 📊 Interpretar Resultados

### Cobertura de Código
- **Meta Global**: ≥80%
- **Meta Serviços**: ≥90% (auth.ts, users.ts)
- **Relatório**: `coverage/lcov-report/index.html`

### Treshold de Falha
```javascript
// Se cobertura < meta, build falha
// Configurado em vitest.config.ts
thresholds: {
  global: { statements: 80, branches: 80, functions: 80, lines: 80 },
  'client/src/services/': { statements: 90, ... }
}
```

### Testes E2E
- **Browsers**: Chrome, Firefox, Mobile
- **Screenshots**: Apenas em falhas (`test-results/`)
- **Relatório**: `playwright-report/index.html`

## 🐛 Troubleshooting

### Firebase Emulators
```bash
# Se emulators não subirem
firebase emulators:start --only auth,firestore --debug

# Verificar portas ocupadas
lsof -i :9099 -i :8080

# Limpar dados do emulator
firebase emulators:start --only auth,firestore --export-on-exit=./emulator-data
```

### Problemas Comuns

**1. "TypeError: Cannot read property 'currentUser' of undefined"**
- Verificar se mocks do Firebase estão corretos
- Rodar: `npm run test:unit -- --reporter=verbose`

**2. "Timeout waiting for Firebase Emulators"**
- Verificar se `firebase-tools` está instalado globalmente
- Tentar: `firebase login` se necessário

**3. "Browser not found" (Playwright)**
- Instalar browsers: `npx playwright install --with-deps`

**4. "Port already in use"**
- Matar processos: `pkill -f "firebase emulators"`
- Ou mudar porta em `firebase.json`

## 📅 Execução em CI/CD

### GitHub Actions
Arquivo: `.github/workflows/test.yml`

**Quality Gates:**
- ✅ TypeScript sem erros
- ✅ Zero textos em inglês
- ✅ Cobertura ≥80%
- ✅ Todos os testes passando
- ✅ Browsers E2E funcionando

### Local (Simulando CI)
```bash
# Simular pipeline completa
CI=true ./scripts/run-tests.sh

# Com timeouts mais rigorosos
CI=true npm run test:e2e -- --timeout=30000
```

## 🔄 Próximos Passos

1. **Executar testes**: `./scripts/run-tests.sh`
2. **Verificar cobertura**: Abrir `coverage/lcov-report/index.html`
3. **Verificar E2E**: Abrir `playwright-report/index.html`
4. **Corrigir falhas**: Ver logs detalhados nos arquivos de teste
5. **Implementar casos P3**: Dark mode, acessibilidade avançada

---

**📝 Última atualização:** Janeiro 2025  
**🎯 Status**: Implementação completa P1/P2, P3 opcional