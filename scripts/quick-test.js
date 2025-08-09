#!/usr/bin/env node

/**
 * Script para executar testes rápidos durante desenvolvimento
 */

const { spawn } = require('child_process');
const path = require('path');

const testType = process.argv[2] || 'unit';
const testPattern = process.argv[3];

console.log(`🧪 Executando testes ${testType}${testPattern ? ` (padrão: ${testPattern})` : ''}...`);

function runCommand(command, args, options = {}) {
  return new Promise((resolve, reject) => {
    const proc = spawn(command, args, {
      stdio: 'inherit',
      ...options
    });

    proc.on('close', (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`Command failed with code ${code}`));
      }
    });

    proc.on('error', reject);
  });
}

async function runTests() {
  try {
    switch (testType) {
      case 'unit':
      case 'u':
        const unitArgs = ['vitest', 'run', '--config', 'vitest.config.ts'];
        if (testPattern) unitArgs.push('--testNamePattern', testPattern);
        await runCommand('npx', unitArgs);
        break;

      case 'watch':
      case 'w':
        const watchArgs = ['vitest', '--config', 'vitest.config.ts'];
        if (testPattern) watchArgs.push('--testNamePattern', testPattern);
        await runCommand('npx', watchArgs);
        break;

      case 'e2e':
      case 'e':
        const e2eArgs = ['playwright', 'test', '--config', 'playwright.config.ts'];
        if (testPattern) e2eArgs.push('--grep', testPattern);
        await runCommand('npx', e2eArgs);
        break;

      case 'coverage':
      case 'c':
        await runCommand('npx', ['vitest', 'run', '--coverage', '--config', 'vitest.config.ts']);
        console.log('\n📊 Relatório de cobertura: coverage/lcov-report/index.html');
        break;

      case 'lint':
      case 'l':
        console.log('🔍 Verificando TypeScript...');
        await runCommand('npm', ['run', 'check']);
        
        console.log('🌍 Verificando i18n...');
        await runCommand('npm', ['run', 'check:i18n']);
        break;

      default:
        console.log(`
Uso: node scripts/quick-test.js <tipo> [padrão]

Tipos disponíveis:
  unit, u      - Testes unitários
  watch, w     - Modo watch (desenvolvimento)
  e2e, e       - Testes end-to-end
  coverage, c  - Testes com cobertura
  lint, l      - Verificações de lint/TypeScript/i18n

Exemplos:
  node scripts/quick-test.js unit
  node scripts/quick-test.js unit "Auth Service"
  node scripts/quick-test.js e2e "Signup Flow"
  node scripts/quick-test.js watch
        `);
        process.exit(1);
    }

    console.log('✅ Testes concluídos com sucesso!');
    
  } catch (error) {
    console.error('❌ Erro ao executar testes:', error.message);
    process.exit(1);
  }
}

runTests();