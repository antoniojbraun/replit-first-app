/**
 * Helper script para executar testes com Firebase Emulators
 */

import { spawn } from 'child_process';
import waitOn from 'wait-on';

async function startEmulators() {
  console.log('🔥 Iniciando Firebase Emulators...');
  
  const emulatorProcess = spawn('firebase', ['emulators:start', '--only', 'auth,firestore'], {
    stdio: 'inherit',
    detached: false
  });

  // Aguardar emulators subirem
  try {
    await waitOn({
      resources: [
        'tcp:9099', // Firebase Auth
        'tcp:8080'  // Firebase Firestore  
      ],
      delay: 1000,
      timeout: 30000
    });
    
    console.log('✅ Emulators prontos!');
    return emulatorProcess;
  } catch (err) {
    console.error('❌ Erro ao iniciar emulators:', err);
    emulatorProcess.kill();
    process.exit(1);
  }
}

async function runTests(testType = 'unit') {
  const emulatorProcess = await startEmulators();
  
  try {
    console.log(`🧪 Executando testes ${testType}...`);
    
    const testCommand = testType === 'e2e' ? 
      ['playwright', 'test', '--config', 'tests/setup/playwright.config.ts'] :
      ['vitest', 'run', '--config', 'tests/setup/vitest.config.ts'];
    
    const testProcess = spawn('npx', testCommand, {
      stdio: 'inherit'
    });
    
    testProcess.on('close', (code) => {
      console.log(`\n🏁 Testes finalizados com código ${code}`);
      emulatorProcess.kill();
      process.exit(code);
    });
    
  } catch (err) {
    console.error('❌ Erro nos testes:', err);
    emulatorProcess.kill();
    process.exit(1);
  }
}

// CLI interface
if (import.meta.url === `file://${process.argv[1]}`) {
  const testType = process.argv[2] || 'unit';
  runTests(testType);
}

export {
  startEmulators,
  runTests
};