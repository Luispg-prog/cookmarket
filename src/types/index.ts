export type PantryCategory =
  | 'Verduras y Frutas'
  | 'Carnes y Aves'
  | 'Pescados y Mariscos'
  | 'Lácteos y Huevos'
  | 'Despensa y Granos'
  | 'Aceites y Condimentos'
  | 'Panadería y Masas'
  | 'Congelados'
  | 'Bebidas'
  | 'Limpieza y Hogar'
  | 'Otros';

export type MeasurementUnit =
  | 'gr'
  | 'g'
  | 'kg'
  | 'ml'
  | 'L'
  | 'unidades'
  | 'dientes'
  | 'cucharadas'
  | 'cucharaditas'
  | 'latas'
  | 'paquetes'
  | 'rebanadas'
  | 'pizca';

export interface RecipeIngredient {
  id: string;
  name: string;
  quantity: number;
  unit: MeasurementUnit | string;
  category: PantryCategory;
  pantryItemId?: string; // Optional link to an exact pantry item
}

export interface Recipe {
  id: string;
  title: string;
  description: string;
  servings: number; // Base number of diners/portions
  prepTime: number; // In minutes
  category: 'Almuerzo' | 'Cena' | 'Desayuno' | 'Plato único' | 'Postre';
  difficulty: 'Fácil' | 'Media' | 'Avanzada';
  ingredients: RecipeIngredient[];
  instructions: string[];
  imageUrl?: string;
  tags: string[];
  isCustom?: boolean;
  authorId?: string;
  authorName?: string;
  createdAt?: string;
}

export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}

export type DayOfWeek = 'Lunes' | 'Martes' | 'Miércoles' | 'Jueves' | 'Viernes' | 'Sábado' | 'Domingo';
export type MealTime = 'Almuerzo' | 'Cena' | 'Desayuno';
export type WeekNumber = 1 | 2 | 3 | 4;

export interface ScheduledMeal {
  id: string;
  recipeId: string;
  week: WeekNumber; // Semana 1 a 4 del mes
  day: DayOfWeek;
  mealTime: MealTime;
  servings: number;
  notes?: string;
  cooked?: boolean;
}

export interface PlannedRecipe {
  recipeId: string;
  servings: number; // Target portions chosen by user (e.g., 2, 4, 6)
  frequency: number; // How many times planned in this cycle (e.g. 1 or 2)
  notes?: string;
  cookedTimes?: number; // Times this recipe has been prepared and deducted from stock
  scheduledDays?: { week: WeekNumber; day: DayOfWeek; mealTime: MealTime }[];
}

export interface PantryItem {
  id: string;
  name: string;
  category: PantryCategory;
  currentStock: number;
  unit: MeasurementUnit | string;
  minAlertStock: number; // When currentStock <= minAlertStock -> alert
  expirationDate?: string;
  notes?: string;
  lastUpdated?: string;
}

export interface ShoppingItem {
  id: string;
  name: string;
  category: PantryCategory;
  neededQuantity: number;
  unit: MeasurementUnit | string;
  baseUnit?: MeasurementUnit | string;
  inPantryQuantity: number;
  toBuyQuantity: number;
  checked: boolean;
  isManual?: boolean;
  sourceRecipes: {
    recipeId: string;
    recipeTitle: string;
    portionCount: number;
    amount: number;
    daySlot?: string;
  }[];
}

export interface StockAlert {
  itemId: string;
  name: string;
  category: PantryCategory;
  currentStock: number;
  minAlertStock: number;
  unit: MeasurementUnit | string;
  status: 'agotado' | 'critico';
}

export type ActiveTab = 'recipes' | 'planner' | 'shopping' | 'pantry' | 'alerts';
