import JSZip from 'jszip';

export async function downloadSourceCodeZip(): Promise<void> {
  const zip = new JSZip();

  // Load source files at compile time via Vite raw globs
  const sourceModules = import.meta.glob(
    [
      '/src/**/*.{ts,tsx,css}',
      '/index.html',
      '/package.json',
      '/tsconfig.json',
      '/vite.config.ts',
      '/metadata.json',
      '/firestore.rules',
      '/firebase-blueprint.json'
    ],
    { query: '?raw', import: 'default', eager: true }
  );

  for (const [filePath, content] of Object.entries(sourceModules)) {
    const relativePath = filePath.startsWith('/') ? filePath.slice(1) : filePath;
    zip.file(relativePath, content as string);
  }

  // Add README
  zip.file(
    'README.md',
    `# GastroPlan - Código Fuente

Aplicación de gestión de recetas, planificación mensual por día de la semana, control de despensa con alertas de stock, autenticación de usuarios y exportación de listas de compra en PDF.

## Instrucciones de Inicio

1. Instalar dependencias:
   \`\`\`bash
   npm install
   \`\`\`

2. Iniciar el entorno de desarrollo:
   \`\`\`bash
   npm run dev
   \`\`\`

3. Construir para producción:
   \`\`\`bash
   npm run build
   \`\`\`
`
  );

  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'gastroplan-codigo-fuente.zip';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
