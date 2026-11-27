import { PantryItem, Recipe, PlannedRecipe, ShoppingItem, StockAlert, PantryCategory, ScheduledMeal } from '../types';

/**
 * Normalizes text for matching ingredients (removes accents, lowercase, trimmed)
 */
export function normalizeName(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

/**
 * Normalizes unit so 'g' and 'gr' are recognized as identical
 */
export function normalizeUnit(unit: string): string {
  const norm = unit.toLowerCase().trim();
  if (norm === 'g' || norm === 'gr' || norm === 'gramo' || norm === 'gramos') return 'gr';
  if (norm === 'kg' || norm === 'kilo' || norm === 'kilos' || norm === 'kilogramo') return 'kg';
  if (norm === 'l' || norm === 'litro' || norm === 'litros') return 'L';
  if (norm === 'ml' || norm === 'mililitro' || norm === 'mililitros') return 'ml';
  return norm;
}

export function areUnitsCompatible(firstUnit: string, secondUnit: string): boolean {
  const first = normalizeUnit(firstUnit);
  const second = normalizeUnit(secondUnit);
  if (first === second) return true;

  const massUnits = ['gr', 'kg'];
  if (massUnits.includes(first) && massUnits.includes(second)) return true;

  const volumeUnits = ['ml', 'L'];
  return volumeUnits.includes(first) && volumeUnits.includes(second);
}

export function convertQuantity(quantity: number, fromUnit: string, toUnit: string): number {
  const from = normalizeUnit(fromUnit);
  const to = normalizeUnit(toUnit);
  if (from === to) return quantity;

  const massFactors: Record<string, number> = { gr: 1, kg: 1000 };
  if (from in massFactors && to in massFactors) {
    return Number((quantity * massFactors[from] / massFactors[to]).toFixed(3));
  }

  const volumeFactors: Record<string, number> = { ml: 1, L: 1000 };
  if (from in volumeFactors && to in volumeFactors) {
    return Number((quantity * volumeFactors[from] / volumeFactors[to]).toFixed(3));
  }

  return quantity;
}

/**
 * Displays 'g' as 'gr' for standard Spanish notation
 */
export function formatUnit(unit: string): string {
  if (!unit) return '';
  const trimmed = unit.trim();
  if (trimmed.toLowerCase() === 'g') return 'gr';
  return trimmed;
}

/**
 * Finds matching pantry item for an ingredient name
 */
export function findPantryMatch(
  ingredientName: string,
  pantry: PantryItem[],
  unit?: string
): PantryItem | undefined {
  const normIng = normalizeName(ingredientName);
  const isCompatible = (item: PantryItem) => !unit || areUnitsCompatible(item.unit, unit);
  
  // Exact normalized match
  const exact = pantry.find(p => normalizeName(p.name) === normIng && isCompatible(p));
  if (exact) return exact;

  // Substring match (e.g. "Cebolla dulce" -> "Cebolla", or "Huevos grandes" -> "Huevos")
  return pantry.find(p => {
    const normPantry = normalizeName(p.name);
    return isCompatible(p) && (normIng.includes(normPantry) || normPantry.includes(normIng));
  });
}

/**
 * Calculates compiled shopping list from scheduled meals, planned recipes, and current pantry stock
 */
export function calculateShoppingList(
  recipes: Recipe[],
  plannedRecipes: PlannedRecipe[],
  pantry: PantryItem[],
  deductPantryStock: boolean,
  manualItems: { id: string; name: string; quantity: number; unit: string; category: PantryCategory; checked: boolean }[] = [],
  scheduledMeals: ScheduledMeal[] = []
): ShoppingItem[] {
  const map = new Map<string, ShoppingItem>();

  // Helper to add an ingredient consumption to map
  const addIngredientConsumption = (
    recipe: Recipe,
    targetServings: number,
    daySlotText?: string
  ) => {
    const baseServings = Math.max(1, recipe.servings);
    const multiplier = targetServings / baseServings;

    for (const ing of recipe.ingredients) {
      const key = `${normalizeName(ing.name)}_${normalizeUnit(ing.unit)}`;
      const scaledAmount = Number((ing.quantity * multiplier).toFixed(1));
      const displayUnit = formatUnit(ing.unit);

      if (map.has(key)) {
        const existing = map.get(key)!;
        existing.neededQuantity = Number((existing.neededQuantity + scaledAmount).toFixed(1));
        existing.sourceRecipes.push({
          recipeId: recipe.id,
          recipeTitle: recipe.title,
          portionCount: targetServings,
          amount: scaledAmount,
          daySlot: daySlotText
        });
      } else {
        const pantryMatch = findPantryMatch(ing.name, pantry, ing.unit);
        const inPantryQuantity = pantryMatch
          ? convertQuantity(pantryMatch.currentStock, pantryMatch.unit, ing.unit)
          : 0;

        map.set(key, {
          id: `shop-${key}`,
          name: ing.name,
          category: ing.category,
          neededQuantity: scaledAmount,
          unit: displayUnit,
          inPantryQuantity,
          toBuyQuantity: 0,
          checked: false,
          isManual: false,
          sourceRecipes: [
            {
              recipeId: recipe.id,
              recipeTitle: recipe.title,
              portionCount: targetServings,
              amount: scaledAmount,
              daySlot: daySlotText
            }
          ]
        });
      }
    }
  };

  // If there are scheduled meals by day of week, use them!
  if (scheduledMeals.length > 0) {
    for (const sm of scheduledMeals) {
      const recipe = recipes.find(r => r.id === sm.recipeId);
      if (!recipe) continue;
      const daySlotText = `Sem ${sm.week} · ${sm.day} (${sm.mealTime})`;
      addIngredientConsumption(recipe, sm.servings, daySlotText);
    }
  } else {
    // Fallback: iterate over planned recipes
    for (const plan of plannedRecipes) {
      const recipe = recipes.find(r => r.id === plan.recipeId);
      if (!recipe) continue;

      const baseServings = Math.max(1, recipe.servings);
      const targetServings = Math.max(1, plan.servings);
      const frequency = Math.max(1, plan.frequency || 1);

      for (let i = 0; i < frequency; i++) {
        addIngredientConsumption(recipe, targetServings);
      }
    }
  }

  // Add manual items
  for (const manual of manualItems) {
    const key = `manual_${normalizeName(manual.name)}_${normalizeUnit(manual.unit)}`;
    const pantryMatch = findPantryMatch(manual.name, pantry, manual.unit);
    const inPantryQuantity = pantryMatch
      ? convertQuantity(pantryMatch.currentStock, pantryMatch.unit, manual.unit)
      : 0;

    map.set(key, {
      id: manual.id,
      name: manual.name,
      category: manual.category,
      neededQuantity: manual.quantity,
      unit: formatUnit(manual.unit),
      inPantryQuantity,
      toBuyQuantity: manual.quantity,
      checked: manual.checked,
      isManual: true,
      sourceRecipes: []
    });
  }

  // Calculate final toBuyQuantity depending on deductPantryStock toggle
  const list = Array.from(map.values()).map(item => {
    let toBuy: number;
    if (item.isManual) {
      toBuy = item.neededQuantity;
    } else if (deductPantryStock) {
      toBuy = Math.max(0, Number((item.neededQuantity - item.inPantryQuantity).toFixed(1)));
    } else {
      toBuy = item.neededQuantity;
    }

    return {
      ...item,
      toBuyQuantity: toBuy
    };
  });

  return list;
}

/**
 * Returns pantry items that are out of stock (0) or low (<= minAlertStock)
 */
export function getStockAlerts(pantry: PantryItem[]): StockAlert[] {
  const alerts: StockAlert[] = [];

  for (const item of pantry) {
    const formattedUnit = formatUnit(item.unit);
    if (item.currentStock <= 0) {
      alerts.push({
        itemId: item.id,
        name: item.name,
        category: item.category,
        currentStock: Math.max(0, item.currentStock),
        minAlertStock: item.minAlertStock,
        unit: formattedUnit,
        status: 'agotado'
      });
    } else if (item.currentStock <= item.minAlertStock) {
      alerts.push({
        itemId: item.id,
        name: item.name,
        category: item.category,
        currentStock: item.currentStock,
        minAlertStock: item.minAlertStock,
        unit: formattedUnit,
        status: 'critico'
      });
    }
  }

  // Sort out of stock first, then critical
  return alerts.sort((a, b) => {
    if (a.status === 'agotado' && b.status !== 'agotado') return -1;
    if (a.status !== 'agotado' && b.status === 'agotado') return 1;
    return a.name.localeCompare(b.name);
  });
}

/**
 * Prepares stock deduction when user cooks a recipe
 */
export function deductStockForRecipe(
  recipe: Recipe,
  portionsCooked: number,
  pantry: PantryItem[]
): {
  updatedPantry: PantryItem[];
  deductions: { name: string; deducted: number; remaining: number; unit: string }[];
} {
  const ratio = portionsCooked / Math.max(1, recipe.servings);
  const updatedPantry = [...pantry];
  const deductions: { name: string; deducted: number; remaining: number; unit: string }[] = [];

  for (const ing of recipe.ingredients) {
    const amountToDeduct = Number((ing.quantity * ratio).toFixed(1));
    const pantryIdx = updatedPantry.findIndex(
      p => normalizeName(p.name) === normalizeName(ing.name) ||
           normalizeName(p.name).includes(normalizeName(ing.name)) ||
           normalizeName(ing.name).includes(normalizeName(p.name))
    );

    if (pantryIdx >= 0) {
      const current = updatedPantry[pantryIdx];
      const newStock = Math.max(0, Number((current.currentStock - amountToDeduct).toFixed(1)));
      updatedPantry[pantryIdx] = {
        ...current,
        currentStock: newStock,
        unit: formatUnit(current.unit),
        lastUpdated: new Date().toISOString()
      };
      deductions.push({
        name: current.name,
        deducted: amountToDeduct,
        remaining: newStock,
        unit: formatUnit(current.unit)
      });
    } else {
      // Item wasn't tracked in pantry, optionally create it with 0
      const newItem: PantryItem = {
        id: `pan-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        name: ing.name,
        category: ing.category,
        currentStock: 0,
        unit: formatUnit(ing.unit),
        minAlertStock: Math.max(1, Math.round(ing.quantity)),
        lastUpdated: new Date().toISOString()
      };
      updatedPantry.push(newItem);
      deductions.push({
        name: ing.name,
        deducted: amountToDeduct,
        remaining: 0,
        unit: formatUnit(ing.unit)
      });
    }
  }

  return { updatedPantry, deductions };
}

/**
 * Formats shopping list for WhatsApp sharing
 */
export function formatWhatsAppShoppingList(
  items: ShoppingItem[],
  recipesCount: number,
  plannedServings: number,
  deductPantryStock: boolean
): string {
  const toBuyItems = items.filter(i => i.toBuyQuantity > 0);
  
  let text = `🛒 *LISTA DE LA COMPRA - GASTROPLAN*\n`;
  text += `📅 Generada: ${new Date().toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}\n`;
  text += `🍽️ Recetas planificadas: ${recipesCount} | Total raciones: ${plannedServings}\n`;
  text += `📦 Modo despensa: ${deductPantryStock ? 'Descontando stock existente' : 'Cantidades completas de recetas'}\n\n`;

  // Group by category
  const categories = Array.from(new Set(toBuyItems.map(i => i.category)));
  
  for (const cat of categories) {
    const catItems = toBuyItems.filter(i => i.category === cat);
    if (catItems.length === 0) continue;
    
    text += `*${cat.toUpperCase()}*\n`;
    for (const item of catItems) {
      const checkMark = item.checked ? '✅' : '⬜';
      const u = formatUnit(item.unit);
      text += `${checkMark} ${item.name}: *${item.toBuyQuantity} ${u}*`;
      if (deductPantryStock && item.inPantryQuantity > 0) {
        text += ` _(En despensa: ${item.inPantryQuantity} ${u})_`;
      }
      text += `\n`;
    }
    text += `\n`;
  }

  text += `✨ Creado con GastroPlan`;
  return text;
}

/**
 * Generates CSV string for export
 */
export function formatCSV(items: ShoppingItem[]): string {
  const headers = ['Producto', 'Categoría', 'Cantidad a Comprar', 'Unidad', 'En Despensa', 'Necesario Total', 'Estado'];
  const rows = items.map(i => [
    `"${i.name.replace(/"/g, '""')}"`,
    `"${i.category}"`,
    i.toBuyQuantity,
    `"${formatUnit(i.unit)}"`,
    i.inPantryQuantity,
    i.neededQuantity,
    i.checked ? '"Comprado"' : '"Pendiente"'
  ]);

  return [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
}
