import { PantryCategory, PantryItem, Recipe, PlannedRecipe, DayOfWeek, MealTime, ScheduledMeal } from '../types';

export const PANTRY_CATEGORIES: { name: PantryCategory; color: string; bg: string; icon: string }[] = [
  { name: 'Verduras y Frutas', color: 'text-emerald-700', bg: 'bg-emerald-50 border-emerald-200', icon: 'Apple' },
  { name: 'Carnes y Aves', color: 'text-rose-700', bg: 'bg-rose-50 border-rose-200', icon: 'Beef' },
  { name: 'Pescados y Mariscos', color: 'text-sky-700', bg: 'bg-sky-50 border-sky-200', icon: 'Fish' },
  { name: 'Lácteos y Huevos', color: 'text-amber-700', bg: 'bg-amber-50 border-amber-200', icon: 'Egg' },
  { name: 'Despensa y Granos', color: 'text-yellow-800', bg: 'bg-yellow-50 border-yellow-200', icon: 'Wheat' },
  { name: 'Aceites y Condimentos', color: 'text-orange-700', bg: 'bg-orange-50 border-orange-200', icon: 'Sparkles' },
  { name: 'Panadería y Masas', color: 'text-amber-800', bg: 'bg-amber-100/60 border-amber-300', icon: 'Croissant' },
  { name: 'Congelados', color: 'text-cyan-700', bg: 'bg-cyan-50 border-cyan-200', icon: 'Snowflake' },
  { name: 'Bebidas', color: 'text-indigo-700', bg: 'bg-indigo-50 border-indigo-200', icon: 'Coffee' },
  { name: 'Limpieza y Hogar', color: 'text-purple-700', bg: 'bg-purple-50 border-purple-200', icon: 'Sparkle' },
  { name: 'Otros', color: 'text-slate-700', bg: 'bg-slate-100 border-slate-300', icon: 'Package' },
];

export const INITIAL_RECIPES: Recipe[] = [
  {
    id: 'rec-1',
    title: 'Paella Valenciana Tradicional',
    description: 'Arroz español con pollo campero, judías verdes planas, garrofó y azafrán con socarrat perfecto.',
    servings: 4,
    prepTime: 45,
    category: 'Almuerzo',
    difficulty: 'Media',
    tags: ['Tradicional', 'Arroz', 'Sin gluten'],
    imageUrl: 'https://images.unsplash.com/photo-1534080564583-6be75777b70a?auto=format&fit=crop&w=800&q=80',
    ingredients: [
      { id: 'i1', name: 'Arroz bomba', quantity: 400, unit: 'gr', category: 'Despensa y Granos' },
      { id: 'i2', name: 'Pollo troceado', quantity: 600, unit: 'gr', category: 'Carnes y Aves' },
      { id: 'i3', name: 'Judías verdes planas', quantity: 200, unit: 'gr', category: 'Verduras y Frutas' },
      { id: 'i4', name: 'Tomate triturado', quantity: 150, unit: 'gr', category: 'Despensa y Granos' },
      { id: 'i5', name: 'Aceite de oliva virgen extra', quantity: 60, unit: 'ml', category: 'Aceites y Condimentos' },
      { id: 'i6', name: 'Azafrán en hebras', quantity: 1, unit: 'gr', category: 'Aceites y Condimentos' },
      { id: 'i7', name: 'Dientes de ajo', quantity: 3, unit: 'dientes', category: 'Verduras y Frutas' },
      { id: 'i8', name: 'Caldo de pollo', quantity: 1.2, unit: 'L', category: 'Despensa y Granos' }
    ],
    instructions: [
      'Dorar el pollo sazonado en la paella con el aceite de oliva a fuego medio-alto.',
      'Añadir las judías verdes y sofreír un par de minutos.',
      'Hacer hueco en el centro, incorporar el tomate triturado y el ajo picado; sofreír.',
      'Añadir el arroz y nacarar durante 1-2 minutos para que absorba los jugos.',
      'Verter el caldo caliente con el azafrán disuelto. Cocinar 8 min a fuego vivo y 10 min a fuego suave hasta conseguir socarrat.',
      'Dejar reposar 5 minutos tapado con un paño limpio antes de servir.'
    ]
  },
  {
    id: 'rec-2',
    title: 'Tortilla de Patatas con Cebolla',
    description: 'El clásico indiscutible: jugosa en el interior con patatas pochadas lentamente en aceite de oliva.',
    servings: 4,
    prepTime: 35,
    category: 'Cena',
    difficulty: 'Fácil',
    tags: ['Español', 'Vegetariano', 'Rápido'],
    imageUrl: 'https://images.unsplash.com/photo-1628294895950-9805252327bc?auto=format&fit=crop&w=800&q=80',
    ingredients: [
      { id: 'i9', name: 'Huevos grandes', quantity: 6, unit: 'unidades', category: 'Lácteos y Huevos' },
      { id: 'i10', name: 'Patatas', quantity: 700, unit: 'gr', category: 'Verduras y Frutas' },
      { id: 'i11', name: 'Cebolla dulce', quantity: 1, unit: 'unidades', category: 'Verduras y Frutas' },
      { id: 'i12', name: 'Aceite de oliva virgen extra', quantity: 150, unit: 'ml', category: 'Aceites y Condimentos' },
      { id: 'i13', name: 'Sal fina', quantity: 1, unit: 'pizca', category: 'Aceites y Condimentos' }
    ],
    instructions: [
      'Pelar y cortar las patatas en láminas finas y picar la cebolla en juliana.',
      'Pochar a fuego medio-bajo en abundante aceite de oliva hasta que estén tiernas y tiernamente caramelizadas.',
      'Escurrir bien el aceite y mezclar con los huevos batidos. Dejar reposar 5 minutos.',
      'Cuajar en sartén antiadherente a fuego medio 2 minutos por lado dejando el centro meloso.'
    ]
  },
  {
    id: 'rec-3',
    title: 'Pollo al Curry con Leche de Coco',
    description: 'Pechuga tierna con salsa aromática de curry amarillo, jengibre y arroz basmati esponjoso.',
    servings: 3,
    prepTime: 30,
    category: 'Almuerzo',
    difficulty: 'Fácil',
    tags: ['Aromático', 'Exótico', 'Rico en proteína'],
    imageUrl: 'https://images.unsplash.com/photo-1588166524941-3bf61a9c41db?auto=format&fit=crop&w=800&q=80',
    ingredients: [
      { id: 'i14', name: 'Pechuga de pollo', quantity: 500, unit: 'gr', category: 'Carnes y Aves' },
      { id: 'i15', name: 'Leche de coco', quantity: 400, unit: 'ml', category: 'Despensa y Granos' },
      { id: 'i16', name: 'Curry en polvo', quantity: 2, unit: 'cucharadas', category: 'Aceites y Condimentos' },
      { id: 'i17', name: 'Cebolla', quantity: 1, unit: 'unidades', category: 'Verduras y Frutas' },
      { id: 'i18', name: 'Arroz basmati', quantity: 250, unit: 'gr', category: 'Despensa y Granos' },
      { id: 'i19', name: 'Dientes de ajo', quantity: 2, unit: 'dientes', category: 'Verduras y Frutas' },
      { id: 'i20', name: 'Espinacas frescas', quantity: 100, unit: 'gr', category: 'Verduras y Frutas' }
    ],
    instructions: [
      'Cortar el pollo en dados y dorar en sartén con un poco de aceite.',
      'Sofreír la cebolla picada y el ajo. Añadir el curry y tostar 30 segundos.',
      'Verter la leche de coco y dejar cocer a fuego lento 15 minutos.',
      'Agregar las espinacas al final hasta que se reduzcan.',
      'Servir caliente acompañado de arroz basmati cocido.'
    ]
  },
  {
    id: 'rec-4',
    title: 'Espaguetis Boloñesa Caseros',
    description: 'Pasta al dente con salsa boloñesa lenta de carne picada seleccionada, verduras y albahaca fresca.',
    servings: 4,
    prepTime: 40,
    category: 'Almuerzo',
    difficulty: 'Fácil',
    tags: ['Pasta', 'Italiano', 'Para toda la familia'],
    imageUrl: 'https://images.unsplash.com/photo-1621996346565-e3d5d6281788?auto=format&fit=crop&w=800&q=80',
    ingredients: [
      { id: 'i21', name: 'Espaguetis', quantity: 400, unit: 'gr', category: 'Despensa y Granos' },
      { id: 'i22', name: 'Carne picada mixta', quantity: 500, unit: 'gr', category: 'Carnes y Aves' },
      { id: 'i23', name: 'Tomate frito o triturado', quantity: 400, unit: 'gr', category: 'Despensa y Granos' },
      { id: 'i24', name: 'Zanahoria', quantity: 2, unit: 'unidades', category: 'Verduras y Frutas' },
      { id: 'i25', name: 'Cebolla', quantity: 1, unit: 'unidades', category: 'Verduras y Frutas' },
      { id: 'i26', name: 'Queso Parmesano', quantity: 80, unit: 'gr', category: 'Lácteos y Huevos' },
      { id: 'i27', name: 'Aceite de oliva virgen extra', quantity: 30, unit: 'ml', category: 'Aceites y Condimentos' }
    ],
    instructions: [
      'Picar fino la cebolla y la zanahoria; sofreír con aceite 8 minutos.',
      'Añadir la carne picada y dorar desmenuzando con espátula.',
      'Incorporar el tomate triturado, salpimentar y cocinar a fuego bajo 25 min.',
      'Hervir los espaguetis en abundante agua con sal al dente.',
      'Mezclar pasta con salsa y servir con abundante parmesano rallado.'
    ]
  },
  {
    id: 'rec-5',
    title: 'Salmón al Horno con Verduras Asadas',
    description: 'Lomos jugosos de salmón fresco sobre cama de calabacín, tomates cherry y toque de limón.',
    servings: 2,
    prepTime: 25,
    category: 'Cena',
    difficulty: 'Fácil',
    tags: ['Saludable', 'Omega 3', 'Keto'],
    imageUrl: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=800&q=80',
    ingredients: [
      { id: 'i28', name: 'Lomos de salmón fresco', quantity: 400, unit: 'gr', category: 'Pescados y Mariscos' },
      { id: 'i29', name: 'Calabacín', quantity: 1, unit: 'unidades', category: 'Verduras y Frutas' },
      { id: 'i30', name: 'Tomates cherry', quantity: 200, unit: 'gr', category: 'Verduras y Frutas' },
      { id: 'i31', name: 'Limón', quantity: 1, unit: 'unidades', category: 'Verduras y Frutas' },
      { id: 'i32', name: 'Aceite de oliva virgen extra', quantity: 25, unit: 'ml', category: 'Aceites y Condimentos' }
    ],
    instructions: [
      'Precalentar el horno a 200°C.',
      'Cortar el calabacín en rodajas y disponer en bandeja con los tomates cherry.',
      'Colocar encima los lomos de salmón, regar con aceite, sal y rodajas de limón.',
      'Hornear durante 15-18 minutos hasta que el salmón esté tierno y rosado.'
    ]
  },
  {
    id: 'rec-6',
    title: 'Ensalada Mediterránea con Garbanzos y Feta',
    description: 'Fresca, saciante y nutritiva con garbanzos cocidos, pepino crujiente, queso feta y orégano.',
    servings: 3,
    prepTime: 15,
    category: 'Cena',
    difficulty: 'Fácil',
    tags: ['Rápido', 'Vegetariano', 'Sin cocción'],
    imageUrl: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80',
    ingredients: [
      { id: 'i33', name: 'Garbanzos cocidos', quantity: 400, unit: 'gr', category: 'Despensa y Granos' },
      { id: 'i34', name: 'Queso feta', quantity: 150, unit: 'gr', category: 'Lácteos y Huevos' },
      { id: 'i35', name: 'Pepino', quantity: 1, unit: 'unidades', category: 'Verduras y Frutas' },
      { id: 'i36', name: 'Tomate de ensalada', quantity: 2, unit: 'unidades', category: 'Verduras y Frutas' },
      { id: 'i37', name: 'Aceitunas negras', quantity: 80, unit: 'gr', category: 'Despensa y Granos' },
      { id: 'i38', name: 'Aceite de oliva virgen extra', quantity: 30, unit: 'ml', category: 'Aceites y Condimentos' }
    ],
    instructions: [
      'Enjuagar y escurrir los garbanzos cocidos.',
      'Cortar el pepino, los tomates y el queso feta en cubitos homogéneos.',
      'Mezclar en un bol amplio junto con las aceitunas negras.',
      'Aliñar con aceite de oliva virgen extra, vinagre y orégano seco.'
    ]
  }
];

export const INITIAL_PANTRY: PantryItem[] = [
  {
    id: 'pan-1',
    name: 'Aceite de oliva virgen extra',
    category: 'Aceites y Condimentos',
    currentStock: 150,
    unit: 'ml',
    minAlertStock: 250, // CRITICAL: below alert threshold!
    lastUpdated: new Date().toISOString()
  },
  {
    id: 'pan-2',
    name: 'Arroz bomba',
    category: 'Despensa y Granos',
    currentStock: 200,
    unit: 'gr',
    minAlertStock: 400, // CRITICAL: below alert threshold!
    lastUpdated: new Date().toISOString()
  },
  {
    id: 'pan-3',
    name: 'Huevos grandes',
    category: 'Lácteos y Huevos',
    currentStock: 0, // OUT OF STOCK: Alert status 'agotado'!
    unit: 'unidades',
    minAlertStock: 4,
    lastUpdated: new Date().toISOString()
  },
  {
    id: 'pan-4',
    name: 'Cebolla',
    category: 'Verduras y Frutas',
    currentStock: 0, // OUT OF STOCK: Alert status 'agotado'!
    unit: 'unidades',
    minAlertStock: 2,
    lastUpdated: new Date().toISOString()
  },
  {
    id: 'pan-5',
    name: 'Patatas',
    category: 'Verduras y Frutas',
    currentStock: 1200,
    unit: 'gr',
    minAlertStock: 500,
    lastUpdated: new Date().toISOString()
  },
  {
    id: 'pan-6',
    name: 'Dientes de ajo',
    category: 'Verduras y Frutas',
    currentStock: 8,
    unit: 'dientes',
    minAlertStock: 3,
    lastUpdated: new Date().toISOString()
  },
  {
    id: 'pan-7',
    name: 'Leche de coco',
    category: 'Despensa y Granos',
    currentStock: 0, // OUT OF STOCK
    unit: 'ml',
    minAlertStock: 400,
    lastUpdated: new Date().toISOString()
  },
  {
    id: 'pan-8',
    name: 'Espaguetis',
    category: 'Despensa y Granos',
    currentStock: 500,
    unit: 'gr',
    minAlertStock: 250,
    lastUpdated: new Date().toISOString()
  },
  {
    id: 'pan-9',
    name: 'Tomate triturado',
    category: 'Despensa y Granos',
    currentStock: 400,
    unit: 'gr',
    minAlertStock: 200,
    lastUpdated: new Date().toISOString()
  },
  {
    id: 'pan-10',
    name: 'Sal fina',
    category: 'Aceites y Condimentos',
    currentStock: 800,
    unit: 'gr',
    minAlertStock: 100,
    lastUpdated: new Date().toISOString()
  },
  {
    id: 'pan-11',
    name: 'Queso Parmesano',
    category: 'Lácteos y Huevos',
    currentStock: 30, // CRITICAL: low stock
    unit: 'gr',
    minAlertStock: 50,
    lastUpdated: new Date().toISOString()
  },
  {
    id: 'pan-12',
    name: 'Garbanzos cocidos',
    category: 'Despensa y Granos',
    currentStock: 400,
    unit: 'gr',
    minAlertStock: 400,
    lastUpdated: new Date().toISOString()
  }
];

export const DAYS_OF_WEEK: DayOfWeek[] = [
  'Lunes',
  'Martes',
  'Miércoles',
  'Jueves',
  'Viernes',
  'Sábado',
  'Domingo'
];

export const MEAL_TIMES: MealTime[] = ['Almuerzo', 'Cena', 'Desayuno'];

export const INITIAL_PLANNED_RECIPES: PlannedRecipe[] = [
  { recipeId: 'rec-1', servings: 4, frequency: 1 }, // Paella para 4
  { recipeId: 'rec-2', servings: 4, frequency: 2 }, // Tortilla para 4 (2 veces)
  { recipeId: 'rec-4', servings: 4, frequency: 1 }, // Boloñesa para 4
  { recipeId: 'rec-3', servings: 3, frequency: 1 }  // Curry para 3
];

export const INITIAL_SCHEDULED_MEALS: ScheduledMeal[] = [
  {
    id: 'sch-1',
    recipeId: 'rec-1', // Paella
    week: 1,
    day: 'Sábado',
    mealTime: 'Almuerzo',
    servings: 4,
    notes: 'Comida familiar de fin de semana'
  },
  {
    id: 'sch-2',
    recipeId: 'rec-2', // Tortilla de patatas
    week: 1,
    day: 'Lunes',
    mealTime: 'Cena',
    servings: 4,
    notes: 'Cena rápida y clásica'
  },
  {
    id: 'sch-3',
    recipeId: 'rec-4', // Espaguetis Boloñesa
    week: 1,
    day: 'Miércoles',
    mealTime: 'Almuerzo',
    servings: 4,
    notes: 'Comida rica en energía'
  },
  {
    id: 'sch-4',
    recipeId: 'rec-3', // Pollo al curry
    week: 1,
    day: 'Viernes',
    mealTime: 'Almuerzo',
    servings: 3,
    notes: 'Plato aromático para cerrar la semana'
  },
  {
    id: 'sch-5',
    recipeId: 'rec-2', // Tortilla de patatas
    week: 2,
    day: 'Jueves',
    mealTime: 'Cena',
    servings: 4,
    notes: 'Segunda tanda de tortilla'
  }
];

// Sample data for unregistered visitors (read-only showcase)
export const SAMPLE_UNREGISTERED_RECIPE_IDS = ['rec-1', 'rec-2'];

export const SAMPLE_UNREGISTERED_PLANNED_RECIPES: PlannedRecipe[] = [
  { recipeId: 'rec-1', servings: 4, frequency: 1 },
  { recipeId: 'rec-2', servings: 4, frequency: 1 }
];

export const SAMPLE_UNREGISTERED_SCHEDULED_MEALS: ScheduledMeal[] = [
  {
    id: 'demo-meal-1',
    recipeId: 'rec-1', // Paella Valenciana
    week: 1,
    day: 'Sábado',
    mealTime: 'Almuerzo',
    servings: 4,
    notes: 'Comida de fin de semana (Ejemplo)'
  },
  {
    id: 'demo-meal-2',
    recipeId: 'rec-2', // Tortilla de Patatas
    week: 1,
    day: 'Lunes',
    mealTime: 'Cena',
    servings: 4,
    notes: 'Cena rápida (Ejemplo)'
  }
];

export const SAMPLE_UNREGISTERED_PANTRY: PantryItem[] = [
  {
    id: 'demo-pan-1',
    name: 'Arroz bomba',
    category: 'Despensa y Granos',
    currentStock: 1000,
    unit: 'gr',
    minAlertStock: 200,
    notes: 'Arroz para paellas (Muestra)'
  },
  {
    id: 'demo-pan-2',
    name: 'Huevos grandes',
    category: 'Lácteos y Huevos',
    currentStock: 12,
    unit: 'unidades',
    minAlertStock: 4,
    notes: 'Huevos camperos (Muestra)'
  },
  {
    id: 'demo-pan-3',
    name: 'Aceite de oliva virgen extra',
    category: 'Aceites y Condimentos',
    currentStock: 500,
    unit: 'ml',
    minAlertStock: 150,
    notes: 'Aceite virgen extra (Muestra)'
  }
];

