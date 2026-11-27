const fs = require('fs');
const path = require('path');
const JSZip = require('jszip');

async function createZip() {
  const zip = new JSZip();
  const rootDir = path.resolve(__dirname, '..');
  const publicDir = path.join(rootDir, 'public');

  if (!fs.existsSync(publicDir)) {
    fs.mkdirSync(publicDir, { recursive: true });
  }

  const filesToInclude = [
    'package.json',
    'tsconfig.json',
    'vite.config.ts',
    'index.html',
    'metadata.json',
    '.env.example',
    'README.md',
    'src/main.tsx',
    'src/App.tsx',
    'src/index.css',
    'src/types/index.ts',
    'src/data/initialData.ts',
    'src/utils/calculator.ts',
    'src/utils/sourceDownloader.ts',
    'src/components/Navbar.tsx',
    'src/components/RecipeCard.tsx',
    'src/components/RecipeModal.tsx',
    'src/components/RecipeUploadModal.tsx',
    'src/components/CookModal.tsx',
    'src/components/ExportModal.tsx',
    'src/components/PlannerView.tsx',
    'src/components/ShoppingListView.tsx',
    'src/components/PantryView.tsx',
    'src/components/AlertsView.tsx',
    'src/components/RecipeListView.tsx',
  ];

  for (const relPath of filesToInclude) {
    const fullPath = path.join(rootDir, relPath);
    if (fs.existsSync(fullPath)) {
      const content = fs.readFileSync(fullPath, 'utf8');
      zip.file(relPath, content);
    }
  }

  const buffer = await zip.generateAsync({
    type: 'nodebuffer',
    compression: 'DEFLATE',
    compressionOptions: { level: 9 },
  });

  const zipPath = path.join(publicDir, 'gastroplan_codigo_fuente.zip');
  fs.writeFileSync(zipPath, buffer);
  console.log(`ZIP created successfully at ${zipPath} (${buffer.length} bytes)`);
}

createZip().catch(console.error);
