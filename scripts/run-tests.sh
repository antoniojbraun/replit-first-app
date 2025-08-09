#!/bin/bash

set -e

echo "🧪 Executando Suite Completa de Testes"
echo "======================================"

# Cores para output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Função para logging
log_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

log_warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Verificar se dependências estão instaladas
log_info "Verificando dependências..."
if ! command -v firebase &> /dev/null; then
    log_error "Firebase CLI não encontrado. Execute: npm install -g firebase-tools"
    exit 1
fi

if ! command -v npx &> /dev/null; then
    log_error "NPX não encontrado. Certifique-se que Node.js está instalado"
    exit 1
fi

# Limpar artefatos anteriores
log_info "Limpando artefatos de testes anteriores..."
rm -rf coverage/ playwright-report/ test-results/

# 1. TypeScript Check
log_info "Executando verificação TypeScript..."
npm run check || {
    log_error "Verificação TypeScript falhou"
    exit 1
}

# 2. i18n Check  
log_info "Verificando textos em português (zero inglês)..."
npm run check:i18n || {
    log_error "Encontrados textos em inglês na aplicação"
    exit 1
}

# 3. Iniciar Firebase Emulators
log_info "Iniciando Firebase Emulators..."
firebase emulators:start --only auth,firestore &
EMULATOR_PID=$!

# Aguardar emulators subirem
log_info "Aguardando emulators ficarem prontos..."
npx wait-on tcp:9099 tcp:8080 --timeout 60000 || {
    log_error "Timeout ao aguardar Firebase Emulators"
    kill $EMULATOR_PID 2>/dev/null || true
    exit 1
}

log_info "Firebase Emulators prontos!"

# 4. Testes unitários
log_info "Executando testes unitários com coverage..."
npm run test:unit || {
    log_error "Testes unitários falharam"
    kill $EMULATOR_PID 2>/dev/null || true
    exit 1
}

# 5. Iniciar servidor de desenvolvimento  
log_info "Iniciando servidor de desenvolvimento..."
npm run dev &
SERVER_PID=$!

# Aguardar servidor subir
log_info "Aguardando servidor ficar pronto..."
npx wait-on http://localhost:5000 --timeout 60000 || {
    log_error "Timeout ao aguardar servidor de desenvolvimento"
    kill $EMULATOR_PID 2>/dev/null || true
    kill $SERVER_PID 2>/dev/null || true
    exit 1
}

# 6. Instalar browsers do Playwright (se necessário)
log_info "Verificando browsers do Playwright..."
npx playwright install --with-deps chromium firefox

# 7. Testes E2E
log_info "Executando testes E2E..."
npm run test:e2e || {
    log_error "Testes E2E falharam"
    kill $EMULATOR_PID 2>/dev/null || true
    kill $SERVER_PID 2>/dev/null || true
    exit 1
}

# 8. Cleanup
log_info "Finalizando processos..."
kill $EMULATOR_PID 2>/dev/null || true
kill $SERVER_PID 2>/dev/null || true

# 9. Relatório final
log_info "Gerando relatórios finais..."

if [ -f "coverage/lcov-report/index.html" ]; then
    log_info "Relatório de cobertura: coverage/lcov-report/index.html"
fi

if [ -f "playwright-report/index.html" ]; then
    log_info "Relatório Playwright: playwright-report/index.html"
fi

echo ""
echo "======================================"
log_info "✅ Todos os testes executados com sucesso!"
log_info "📊 Verifique os relatórios de cobertura e E2E"
echo "======================================"