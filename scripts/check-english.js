import fs from 'fs';
import path from 'path';

const root = path.resolve(process.cwd(), 'client/src');
const files = [];

function walk(dir) {
  try {
    for (const f of fs.readdirSync(dir)) {
      const p = path.join(dir, f);
      const st = fs.statSync(p);
      if (st.isDirectory()) walk(p);
      else if (/\.(ts|tsx)$/.test(p)) files.push(p);
    }
  } catch (err) {
    // Ignora diretórios que não existem
  }
}
walk(root);

const suspects = [];
const EN_WORDS = /\b(sign|login|logout|password|email|submit|save|close|error|success|loading|home|profile|help|create|account|forgot|with|google|name|phone|update|settings|tab|welcome|hello|user|menu|button|click|here|please|try|again|invalid|required|field|form|enter|show|hide|cancel|continue|back|next|complete|incomplete|last|updated|quick|actions|status|empty|nothing|yet|more|features|soon|coming|sending|creating)\b/i;

for (const file of files) {
  const content = fs.readFileSync(file, 'utf8');
  // ignora imports, tipos TypeScript e classes Tailwind
  const lines = content.split('\n');
  lines.forEach((line, i) => {
    // Ignora linhas com imports
    if (line.includes('import') || line.includes('export')) return;
    
    // Procura por strings em aspas que contenham palavras em inglês
    const hasQuote = /['"`]([^'"]*[A-Za-z][^'"]*)['"`]/.test(line);
    if (hasQuote) {
      const matches = line.match(/['"`]([^'"]*[A-Za-z][^'"]*)['"`]/g);
      if (matches) {
        for (const match of matches) {
          const content = match.slice(1, -1); // Remove aspas
          // Ignora classes CSS, imports e propriedades técnicas
          if (content.includes('class') || content.includes('src/') || 
              content.includes('data-testid') || content.includes('aria-') ||
              content.includes('bg-') || content.includes('text-') ||
              content.includes('hover:') || content.includes('focus:') ||
              content.includes('dark:') || content.includes('md:') ||
              content.includes('px-') || content.includes('py-') ||
              content.includes('w-') || content.includes('h-') ||
              content.includes('rounded') || content.includes('flex') ||
              content.includes('items-') || content.includes('justify-') ||
              content.includes('space-') || content.includes('gap-') ||
              content.includes('border') || content.includes('shadow') ||
              content.includes('transition') || content.includes('duration') ||
              content.includes('ease') || content.includes('opacity') ||
              content.includes('transform') || content.includes('scale') ||
              content.includes('animate')) {
            continue;
          }
          
          if (EN_WORDS.test(content)) {
            suspects.push(`${file}:${i + 1}  ${line.trim()}`);
            break;
          }
        }
      }
    }
  });
}

if (suspects.length) {
  console.log('⚠️  Possíveis strings em inglês encontradas:\n');
  console.log(suspects.join('\n'));
  process.exit(1);
} else {
  console.log('✅ Sem textos em inglês detectados.');
}