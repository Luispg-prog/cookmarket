# GastroPlan - Planificador de Menús, Despensa y Lista de Compras

Una aplicación web completa construida con React 19, TypeScript y Tailwind CSS para planificar las comidas del mes, escalar raciones para comensales, sincronizar con las existencias de la despensa, generar listas de compra inteligentes con alertas de stock y exportar a WhatsApp, archivos compartidos (JSON/CSV) e impresión.

---

## 🚀 Requisitos y Puesta en Marcha

### Prerrequisitos
- **Node.js** v20.19 o superior, o v22.12 o superior.
- **npm**, **pnpm** o **bun**.

### Instalación de dependencias
```bash
npm install
```

### Iniciar en modo desarrollo
```bash
npm run dev
```
La aplicación estará disponible en `http://localhost:3000`.

### Compilar para producción
```bash
npm run build
```

---

## 🗂️ Estructura del Proyecto

```
├── index.html                   # Punto de entrada HTML con metadata y fuentes
├── metadata.json                # Configuración de AI Studio
├── package.json                 # Dependencias y scripts
├── tsconfig.json                # Configuración de TypeScript
├── vite.config.ts               # Configuración de Vite con plugins React y Tailwind
├── README.md                    # Instrucciones del proyecto
├── src/
│   ├── main.tsx                 # Entrada principal React
│   ├── App.tsx                  # Componente principal con estado y persistencia
│   ├── index.css                # Estilos globales de Tailwind y @media print
│   ├── types/
│   │   └── index.ts             # Modelos de datos (Recipe, Pantry, Shopping, Alerts)
│   ├── data/
│   │   └── initialData.ts       # Recetas y productos de despensa precargados
│   ├── utils/
│   │   ├── calculator.ts        # Algoritmos de cálculo, escalado y exportación
│   │   └── sourceDownloader.ts  # Generador de archivo .zip del código fuente
│   └── components/
│       ├── Navbar.tsx           # Barra de navegación con pestañas y badges
│       ├── RecipeListView.tsx   # Galería y buscador de recetas
│       ├── RecipeCard.tsx       # Ficha de receta con escalador interactivo
│       ├── RecipeModal.tsx      # Detalle de preparación y stock disponible
│       ├── RecipeUploadModal.tsx# Formulario de subida de recetas personalizadas
│       ├── PlannerView.tsx      # Plan de comidas mensual y raciones
│       ├── CookModal.tsx        # Descuento automático de stock al cocinar
│       ├── ShoppingListView.tsx # Lista de compras con filtro de despensa
│       ├── PantryView.tsx       # Gestión de existencias y umbral de alerta
│       ├── AlertsView.tsx       # Alertas de productos agotados y reposición
│       └── ExportModal.tsx      # Exportación a WhatsApp, JSON, CSV y PDF
```

---

## ✨ Características Principales

1. **Gestión de Recetas & Subida**:
   - Recetas precargadas (Paella, Tortilla, Curry, Boloñesa, Salmón, Ensaladas).
   - Creación de recetas personalizadas con comensales base, ingredientes por unidad y pasos.
   - Asistente para parsear recetas desde texto libre.

2. **Escalado Dinámico de Comensales**:
   - Ajusta cuántas personas comerán y todas las cantidades de ingredientes se multiplican en tiempo real.

3. **Lista de la Compra Inteligente con Descuento de Despensa**:
   - Agrupa los ingredientes por pasillo del supermercado.
   - Interruptor *"Descontar lo que tengo en despensa"*: calcula `a comprar = necesario - stock`.
   - Botón *"Guardar comprados en despensa"* que reabastece el inventario.

4. **Descuento de Despensa al Cocinar**:
   - Botón *"¡He cocinado este plato!"* que descuenta exactamente las porciones preparadas.

5. **Alertas de Stock**:
   - Detección inmediata de productos agotados (0 unidades) o por debajo del umbral mínimo de seguridad.
   - Inclusión en 1 clic de todos los productos agotados en la lista de compras.

6. **Exportación y Compartir**:
   - Compartir directo a WhatsApp con formato de lista y casillas.
   - Descarga de archivo compartido `.JSON` y hoja `.CSV`.
   - Formato optimizado para impresión en papel o guardado en PDF.
