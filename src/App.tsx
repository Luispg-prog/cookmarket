import React, { useState, useEffect, useMemo } from 'react';
import { 
  Recipe, 
  PlannedRecipe, 
  PantryItem, 
  ActiveTab, 
  PantryCategory, 
  StockAlert,
  ScheduledMeal,
  ShoppingItem
} from './types';
import { 
  INITIAL_RECIPES, 
  INITIAL_PANTRY, 
  INITIAL_PLANNED_RECIPES,
  INITIAL_SCHEDULED_MEALS,
  PANTRY_CATEGORIES 
} from './data/initialData';
import { 
  calculateShoppingList, 
  getStockAlerts, 
  deductStockForRecipe,
  formatUnit,
  normalizeUnit,
  convertQuantity,
  areUnitsCompatible
} from './utils/calculator';
import { 
  generateShoppingListPDF, 
  generatePantryStockPDF 
} from './utils/pdfGenerator';
import { 
  subscribeToRecipes, 
  addSharedRecipe, 
  deleteSharedRecipe,
  subscribeToUserPantry,
  saveUserPantryItem,
  deleteUserPantryItem,
  batchUpdateUserPantry,
  subscribeToUserScheduledMeals,
  saveUserScheduledMeal,
  deleteUserScheduledMeal,
  batchSaveUserScheduledMeals,
  subscribeToUserPlannedRecipes,
  batchSaveUserPlannedRecipes,
  subscribeToUserManualShoppingItems,
  saveUserManualShoppingItem,
  deleteUserManualShoppingItem,
  ManualShoppingItemData
} from './firebase/firestoreService';
import { useAuth } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { RecipeListView } from './components/RecipeListView';
import { PlannerView } from './components/PlannerView';
import { ShoppingListView } from './components/ShoppingListView';
import { PantryView } from './components/PantryView';
import { AlertsView } from './components/AlertsView';
import { RecipeModal } from './components/RecipeModal';
import { RecipeUploadModal } from './components/RecipeUploadModal';
import { CookModal } from './components/CookModal';
import { ExportModal } from './components/ExportModal';
import { AuthModal } from './components/AuthModal';
import { AlertTriangle, CheckCircle2, Info, X, Cloud, CloudOff, LogIn } from 'lucide-react';

export default function App() {
  const { user, loading: authLoading, error: authError, signInWithGoogle } = useAuth();

  // 1. Core State
  const [recipes, setRecipes] = useState<Recipe[]>(() => {
    try {
      const saved = localStorage.getItem('gastroplan_recipes');
      return saved ? JSON.parse(saved) : INITIAL_RECIPES;
    } catch {
      return INITIAL_RECIPES;
    }
  });

  const [pantry, setPantry] = useState<PantryItem[]>(() => {
    try {
      const saved = localStorage.getItem('gastroplan_pantry');
      return saved ? JSON.parse(saved) : INITIAL_PANTRY;
    } catch {
      return INITIAL_PANTRY;
    }
  });

  const [plannedRecipes, setPlannedRecipes] = useState<PlannedRecipe[]>(() => {
    try {
      const saved = localStorage.getItem('gastroplan_planned');
      return saved ? JSON.parse(saved) : INITIAL_PLANNED_RECIPES;
    } catch {
      return INITIAL_PLANNED_RECIPES;
    }
  });

  const [scheduledMeals, setScheduledMeals] = useState<ScheduledMeal[]>(() => {
    try {
      const saved = localStorage.getItem('gastroplan_scheduled_meals');
      return saved ? JSON.parse(saved) : INITIAL_SCHEDULED_MEALS;
    } catch {
      return INITIAL_SCHEDULED_MEALS;
    }
  });

  const [manualItems, setManualItems] = useState<ManualShoppingItemData[]>(() => {
    try {
      const saved = localStorage.getItem('gastroplan_manual_items');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem('gastroplan_checked_ids');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [shoppingAdjustments, setShoppingAdjustments] = useState<Record<string, number>>(() => {
    try {
      const saved = localStorage.getItem('gastroplan_shopping_adjustments');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [shoppingUnitOverrides, setShoppingUnitOverrides] = useState<Record<string, string>>(() => {
    try {
      const saved = localStorage.getItem('gastroplan_shopping_units');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [removedShoppingItemIds, setRemovedShoppingItemIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('gastroplan_removed_shopping_ids');
      const parsed: unknown = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
    } catch {
      return [];
    }
  });

  // Toggles and active tab
  const [activeTab, setActiveTab] = useState<ActiveTab>('recipes');
  const [deductPantryStock, setDeductPantryStock] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('gastroplan_deduct_pantry');
      return saved !== null ? JSON.parse(saved) : true;
    } catch {
      return true;
    }
  });

  // Toast feedback message
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' | 'warn' } | null>(null);

  // Modals state
  const [selectedRecipeForDetail, setSelectedRecipeForDetail] = useState<Recipe | null>(null);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [recipeToEdit, setRecipeToEdit] = useState<Recipe | null>(null);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [cookModalRecipe, setCookModalRecipe] = useState<{ recipe: Recipe; servings: number } | null>(null);

  useEffect(() => {
    if (authError) {
      setIsAuthModalOpen(true);
    }
  }, [authError]);

  // --------------------------------------------------------------------------
  // FIRESTORE REALTIME SYNC
  // --------------------------------------------------------------------------

  // A. Shared Recipes (Any visitor or logged-in user can view all recipes)
  useEffect(() => {
    const unsubRecipes = subscribeToRecipes(
      (loadedRecipes) => {
        if (loadedRecipes && loadedRecipes.length > 0) {
          setRecipes(loadedRecipes);
          localStorage.setItem('gastroplan_recipes', JSON.stringify(loadedRecipes));
        }
      },
      (err) => console.warn('Modo sin conexión para recetas:', err)
    );

    return () => unsubRecipes();
  }, []);

  // B. User Private Data (Pantry, Meals, Planned Recipes, Shopping Items)
  useEffect(() => {
    if (!user) {
      // User is logged out, restore local storage data
      try {
        const savedPantry = localStorage.getItem('gastroplan_pantry');
        if (savedPantry) setPantry(JSON.parse(savedPantry));
        const savedMeals = localStorage.getItem('gastroplan_scheduled_meals');
        if (savedMeals) setScheduledMeals(JSON.parse(savedMeals));
        const savedPlanned = localStorage.getItem('gastroplan_planned');
        if (savedPlanned) setPlannedRecipes(JSON.parse(savedPlanned));
        const savedManual = localStorage.getItem('gastroplan_manual_items');
        if (savedManual) setManualItems(JSON.parse(savedManual));
      } catch (err) {
        console.error('Error restaurando datos locales:', err);
      }
      return;
    }

    // When user logs in, attach private listeners
    const unsubPantry = subscribeToUserPantry(user.uid, (pantryList) => {
      setPantry(pantryList);
      localStorage.setItem('gastroplan_pantry', JSON.stringify(pantryList));
    });

    const unsubMeals = subscribeToUserScheduledMeals(user.uid, (mealsList) => {
      setScheduledMeals(mealsList);
      localStorage.setItem('gastroplan_scheduled_meals', JSON.stringify(mealsList));
    });

    const unsubPlanned = subscribeToUserPlannedRecipes(user.uid, (plannedList) => {
      setPlannedRecipes(plannedList);
      localStorage.setItem('gastroplan_planned', JSON.stringify(plannedList));
    });

    const unsubManual = subscribeToUserManualShoppingItems(user.uid, (manualList) => {
      setManualItems(manualList);
      localStorage.setItem('gastroplan_manual_items', JSON.stringify(manualList));
    });

    return () => {
      unsubPantry();
      unsubMeals();
      unsubPlanned();
      unsubManual();
    };
  }, [user]);

  // Sync toggles and checked items to localStorage
  useEffect(() => {
    localStorage.setItem('gastroplan_checked_ids', JSON.stringify(checkedIds));
  }, [checkedIds]);

  useEffect(() => {
    localStorage.setItem('gastroplan_shopping_adjustments', JSON.stringify(shoppingAdjustments));
  }, [shoppingAdjustments]);

  useEffect(() => {
    localStorage.setItem('gastroplan_shopping_units', JSON.stringify(shoppingUnitOverrides));
  }, [shoppingUnitOverrides]);

  useEffect(() => {
    localStorage.setItem('gastroplan_removed_shopping_ids', JSON.stringify(removedShoppingItemIds));
  }, [removedShoppingItemIds]);

  useEffect(() => {
    localStorage.setItem('gastroplan_deduct_pantry', JSON.stringify(deductPantryStock));
  }, [deductPantryStock]);

  const showToast = (message: string, type: 'success' | 'info' | 'warn' = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 3500);
  };

  // Stock Alerts computation
  const stockAlerts: StockAlert[] = useMemo(() => {
    return getStockAlerts(pantry);
  }, [pantry]);

  // Shopping List computation (takes into account scheduled meals by day)
  const shoppingList = useMemo<ShoppingItem[]>(() => {
    const list = calculateShoppingList(
      recipes,
      plannedRecipes,
      pantry,
      deductPantryStock,
      manualItems,
      scheduledMeals
    );
    return list.filter(item => !removedShoppingItemIds.includes(item.id)).map(item => {
      const customQuantity = shoppingAdjustments[item.id];
      const baseUnit = normalizeUnit(item.unit);
      const savedDisplayUnit = shoppingUnitOverrides[item.id];
      const displayUnit = savedDisplayUnit && areUnitsCompatible(baseUnit, savedDisplayUnit)
        ? normalizeUnit(savedDisplayUnit)
        : baseUnit;
      const baseToBuyQuantity = customQuantity !== undefined
        ? Math.max(0, customQuantity)
        : item.toBuyQuantity;
      return {
        ...item,
        baseUnit,
        unit: displayUnit,
        neededQuantity: convertQuantity(item.neededQuantity, baseUnit, displayUnit),
        inPantryQuantity: convertQuantity(item.inPantryQuantity, baseUnit, displayUnit),
        checked: !!checkedIds[item.id],
        toBuyQuantity: convertQuantity(baseToBuyQuantity, baseUnit, displayUnit),
      };
    });
  }, [recipes, plannedRecipes, pantry, deductPantryStock, manualItems, scheduledMeals, checkedIds, shoppingAdjustments, shoppingUnitOverrides, removedShoppingItemIds]);

  // Count to buy
  const shoppingItemsToBuyCount = useMemo(() => {
    return shoppingList.filter(i => i.toBuyQuantity > 0).length;
  }, [shoppingList]);

  // --------------------------------------------------------------------------
  // USER ACTIONS & CLOUD PERSISTENCE
  // --------------------------------------------------------------------------

  // Plan Handlers
  const handleTogglePlan = async (recipeId: string, servings: number) => {
    const existingIndex = plannedRecipes.findIndex(p => p.recipeId === recipeId);
    let updatedPlanned: PlannedRecipe[];
    if (existingIndex >= 0) {
      updatedPlanned = plannedRecipes.filter(p => p.recipeId !== recipeId);
      const updatedMeals = scheduledMeals.filter(m => m.recipeId !== recipeId);
      setPlannedRecipes(updatedPlanned);
      setScheduledMeals(updatedMeals);
      if (user) {
        batchSaveUserPlannedRecipes(user.uid, updatedPlanned);
        batchSaveUserScheduledMeals(user.uid, updatedMeals);
      }
      showToast('Receta retirada del plan del mes', 'info');
    } else {
      updatedPlanned = [...plannedRecipes, { recipeId, servings, frequency: 1 }];
      setPlannedRecipes(updatedPlanned);
      if (user) {
        batchSaveUserPlannedRecipes(user.uid, updatedPlanned);
      }
      showToast(`¡Receta añadida al plan para ${servings} comensales!`, 'success');
    }
  };

  const handleUpdatePlanServings = (recipeId: string, servings: number) => {
    const updated = plannedRecipes.map(p => (p.recipeId === recipeId ? { ...p, servings } : p));
    setPlannedRecipes(updated);
    if (user) {
      batchSaveUserPlannedRecipes(user.uid, updated);
    }
  };

  const handleAddScheduledMeal = (mealData: Omit<ScheduledMeal, 'id'>, idToUpdate?: string) => {
    let mealToSave: ScheduledMeal;
    if (idToUpdate) {
      mealToSave = { ...mealData, id: idToUpdate };
      setScheduledMeals(prev => prev.map(m => (m.id === idToUpdate ? mealToSave : m)));
      showToast('Comida actualizada en el calendario', 'info');
    } else {
      mealToSave = {
        ...mealData,
        id: `sch-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      };
      setScheduledMeals(prev => [...prev, mealToSave]);
      showToast(`¡Comida asignada a ${mealData.day} (${mealData.mealTime})!`, 'success');
    }

    if (user) {
      saveUserScheduledMeal(user.uid, mealToSave);
    }

    // Ensure recipe is in plannedRecipes
    if (!plannedRecipes.some(p => p.recipeId === mealData.recipeId)) {
      const updatedPlanned = [
        ...plannedRecipes,
        { recipeId: mealData.recipeId, servings: mealData.servings, frequency: 1 },
      ];
      setPlannedRecipes(updatedPlanned);
      if (user) {
        batchSaveUserPlannedRecipes(user.uid, updatedPlanned);
      }
    }
  };

  const handleRemoveScheduledMeal = (id: string) => {
    setScheduledMeals(prev => prev.filter(m => m.id !== id));
    if (user) {
      deleteUserScheduledMeal(user.uid, id);
    }
    showToast('Comida retirada del día', 'info');
  };

  const handleUpdateScheduledServings = (id: string, servings: number) => {
    const target = scheduledMeals.find(m => m.id === id);
    if (target) {
      const updated = { ...target, servings };
      setScheduledMeals(prev => prev.map(m => (m.id === id ? updated : m)));
      if (user) {
        saveUserScheduledMeal(user.uid, updated);
      }
    }
  };

  const handleUpdateFrequency = (recipeId: string, frequency: number) => {
    const updated = plannedRecipes.map(p => (p.recipeId === recipeId ? { ...p, frequency } : p));
    setPlannedRecipes(updated);
    if (user) {
      batchSaveUserPlannedRecipes(user.uid, updated);
    }
    showToast(`Frecuencia actualizada a ${frequency} vez/veces este mes`, 'info');
  };

  const handleRemovePlan = (recipeId: string) => {
    const updated = plannedRecipes.filter(p => p.recipeId !== recipeId);
    setPlannedRecipes(updated);
    if (user) {
      batchSaveUserPlannedRecipes(user.uid, updated);
    }
    showToast('Receta retirada del plan del mes', 'info');
  };

  // Cooking and Stock deduction handler
  const handleTriggerCookModal = (recipe: Recipe, servings: number) => {
    setCookModalRecipe({ recipe, servings });
  };

  const handleConfirmCook = (recipe: Recipe, servings: number) => {
    const { updatedPantry } = deductStockForRecipe(recipe, servings, pantry);
    setPantry(updatedPantry);

    if (user) {
      batchUpdateUserPantry(user.uid, updatedPantry);
    }

    // Update cooked times in planned recipe
    const updatedPlanned = plannedRecipes.map(p =>
      p.recipeId === recipe.id ? { ...p, cookedTimes: (p.cookedTimes || 0) + 1 } : p
    );
    setPlannedRecipes(updatedPlanned);
    if (user) {
      batchSaveUserPlannedRecipes(user.uid, updatedPlanned);
    }

    showToast(`¡Genial! Ingredientes de "${recipe.title}" descontados del stock de tu despensa.`, 'success');
  };

  // Shopping Handlers
  const handleToggleCheckItem = (id: string) => {
    setCheckedIds(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const handleUpdateShoppingItemQuantity = (id: string, quantity: number) => {
    const item = shoppingList.find(shoppingItem => shoppingItem.id === id);
    const baseQuantity = item
      ? convertQuantity(quantity, item.unit, item.baseUnit || item.unit)
      : quantity;
    setShoppingAdjustments(prev => ({
      ...prev,
      [id]: Math.max(0, baseQuantity)
    }));
  };

  const handleUpdateShoppingItemUnit = (id: string, unit: string) => {
    setShoppingUnitOverrides(prev => ({
      ...prev,
      [id]: unit
    }));
  };

  const handleAddManualItem = (name: string, quantity: number, unit: string, category: PantryCategory) => {
    const newItem: ManualShoppingItemData = {
      id: `man-${Date.now()}`,
      name,
      quantity,
      unit,
      category,
      checked: false
    };
    setManualItems(prev => [...prev, newItem]);
    if (user) {
      saveUserManualShoppingItem(user.uid, newItem);
    }
    showToast(`"${name}" añadido a la lista de compras`, 'success');
  };

  const handleRemoveManualItem = (id: string) => {
    setManualItems(prev => prev.filter(i => i.id !== id));
    if (user) {
      deleteUserManualShoppingItem(user.uid, id);
    }
    showToast('Producto eliminado de la lista', 'info');
  };

  const handleRemoveShoppingItem = (id: string) => {
    const item = shoppingList.find(shoppingItem => shoppingItem.id === id);
    if (!item) return;

    if (item.isManual) {
      handleRemoveManualItem(id);
      return;
    }

    setRemovedShoppingItemIds(prev => prev.includes(id) ? prev : [...prev, id]);
    setCheckedIds(prev => {
      const updated = { ...prev };
      delete updated[id];
      return updated;
    });
    setShoppingAdjustments(prev => {
      const updated = { ...prev };
      delete updated[id];
      return updated;
    });
    showToast(`"${item.name}" eliminado de la lista`, 'info');
  };

  // Re-stock pantry with checked/bought items
  const handleApplyPurchasesToPantry = (boughtItems: typeof shoppingList) => {
    const updated = [...pantry];

    for (const bought of boughtItems) {
      const idx = updated.findIndex(
        p => p.name.toLowerCase().trim() === bought.name.toLowerCase().trim() &&
          areUnitsCompatible(p.unit, bought.unit)
      );
      if (idx >= 0) {
        const quantityInPantryUnit = convertQuantity(
          bought.toBuyQuantity,
          bought.unit,
          updated[idx].unit
        );
        updated[idx] = {
          ...updated[idx],
          currentStock: Number((updated[idx].currentStock + quantityInPantryUnit).toFixed(1)),
          lastUpdated: new Date().toISOString()
        };
      } else {
        updated.push({
          id: `pan-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
          name: bought.name,
          category: bought.category,
          currentStock: bought.toBuyQuantity,
          unit: bought.unit,
          minAlertStock: Math.max(1, Math.round(bought.toBuyQuantity * 0.3)),
          lastUpdated: new Date().toISOString()
        });
      }
    }

    setPantry(updated);
    if (user) {
      batchUpdateUserPantry(user.uid, updated);
    }

    setShoppingAdjustments(prev => {
      const adjustments = { ...prev };
      for (const bought of boughtItems) {
        if (deductPantryStock) {
          delete adjustments[bought.id];
        } else {
          adjustments[bought.id] = 0;
        }
      }
      return adjustments;
    });

    // Uncheck applied items
    const newChecked = { ...checkedIds };
    for (const b of boughtItems) {
      delete newChecked[b.id];
    }
    setCheckedIds(newChecked);

    // Remove bought manual items
    const remainingManual = manualItems.filter(m => !boughtItems.some(b => b.id === m.id));
    setManualItems(remainingManual);
    if (user) {
      for (const b of boughtItems) {
        if (b.isManual) {
          deleteUserManualShoppingItem(user.uid, b.id);
        }
      }
    }

    showToast(`¡${boughtItems.length} productos comprados añadidos al stock de tu despensa!`, 'success');
  };

  // Pantry Handlers
  const handleUpdatePantryItemStock = (id: string, newStock: number) => {
    const updated = pantry.map(item =>
      item.id === id ? { ...item, currentStock: newStock, lastUpdated: new Date().toISOString() } : item
    );
    setPantry(updated);
    if (user) {
      const target = updated.find(i => i.id === id);
      if (target) saveUserPantryItem(user.uid, target);
    }
  };

  const handleUpdatePantryThreshold = (id: string, newThreshold: number) => {
    const updated = pantry.map(item =>
      item.id === id ? { ...item, minAlertStock: newThreshold } : item
    );
    setPantry(updated);
    if (user) {
      const target = updated.find(i => i.id === id);
      if (target) saveUserPantryItem(user.uid, target);
    }
  };

  const handleAddPantryItem = (itemData: Omit<PantryItem, 'id' | 'lastUpdated'>) => {
    const newItem: PantryItem = {
      ...itemData,
      id: `pan-${Date.now()}`,
      lastUpdated: new Date().toISOString()
    };
    setPantry(prev => [newItem, ...prev]);
    if (user) {
      saveUserPantryItem(user.uid, newItem);
    }
    showToast(`"${itemData.name}" guardado en tu despensa`, 'success');
  };

  const handleDeletePantryItem = (id: string) => {
    setPantry(prev => prev.filter(p => p.id !== id));
    if (user) {
      deleteUserPantryItem(user.uid, id);
    }
    showToast('Producto eliminado de la despensa', 'info');
  };

  // Recipe upload / edit / delete (Shared Catalog)
  const handleSaveCustomRecipe = async (newRecipe: Recipe) => {
    const existingRecipe = recipes.find(recipe => recipe.id === newRecipe.id);
    if (existingRecipe && (!user || existingRecipe.authorId !== user.uid)) {
      showToast('Solo puedes editar tus propias recetas.', 'warn');
      return;
    }

    const isEditing = !!existingRecipe;
    setRecipes(prev => isEditing
      ? prev.map(recipe => recipe.id === newRecipe.id ? newRecipe : recipe)
      : [newRecipe, ...prev]
    );
    
    // Save to Firestore shared recipe collection
    await addSharedRecipe(newRecipe, user ? { uid: user.uid, displayName: user.displayName } : undefined);

    if (!isEditing) {
      // Auto-add new recipes to the user's plan
      const updatedPlanned = [...plannedRecipes, { recipeId: newRecipe.id, servings: newRecipe.servings, frequency: 1 }];
      setPlannedRecipes(updatedPlanned);
      if (user) {
        batchSaveUserPlannedRecipes(user.uid, updatedPlanned);
      }
    }

    showToast(
      isEditing
        ? `Receta "${newRecipe.title}" actualizada.`
        : `¡Receta "${newRecipe.title}" compartida en el catálogo público y añadida a tu plan!`,
      'success'
    );
  };

  const handleOpenRecipeUpload = () => {
    setRecipeToEdit(null);
    setIsUploadModalOpen(true);
  };

  const handleEditRecipe = (recipe: Recipe) => {
    if (!user || !recipe.isCustom || recipe.authorId !== user.uid) {
      showToast('Solo puedes editar tus propias recetas.', 'warn');
      return;
    }
    setRecipeToEdit(recipe);
    setIsUploadModalOpen(true);
  };

  const handleCloseRecipeUpload = () => {
    setIsUploadModalOpen(false);
    setRecipeToEdit(null);
  };

  const handleDeleteRecipe = async (recipeId: string) => {
    setRecipes(prev => prev.filter(r => r.id !== recipeId));
    setPlannedRecipes(prev => prev.filter(p => p.recipeId !== recipeId));
    
    // Delete from Firestore
    await deleteSharedRecipe(recipeId);
    showToast('Receta eliminada del catálogo', 'info');
  };

  // Alerts actions
  const handleAddAllAlertsToShopping = () => {
    for (const alert of stockAlerts) {
      const qtyToAdd = alert.minAlertStock > 0 ? alert.minAlertStock : 1;
      const alreadyInManual = manualItems.some(
        m => m.name.toLowerCase().trim() === alert.name.toLowerCase().trim()
      );
      if (!alreadyInManual) {
        handleAddManualItem(alert.name, qtyToAdd, alert.unit, alert.category);
      }
    }
    showToast(`¡${stockAlerts.length} productos con alerta añadidos a la lista de la compra!`, 'success');
    setActiveTab('shopping');
  };

  const handleQuickRestock = (itemId: string, qty: number) => {
    const updated = pantry.map(p =>
      p.id === itemId
        ? { ...p, currentStock: Number((p.currentStock + qty).toFixed(1)), lastUpdated: new Date().toISOString() }
        : p
    );
    setPantry(updated);
    if (user) {
      const target = updated.find(p => p.id === itemId);
      if (target) saveUserPantryItem(user.uid, target);
    }
    showToast('Stock repuesto en tu despensa', 'success');
  };

  return (
    <div className="min-h-screen bg-transparent flex flex-col selection:bg-[#f7a63b]/30 selection:text-[#0d2a42]">
      {/* Top Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        plannedCount={scheduledMeals.length > 0 ? scheduledMeals.length : plannedRecipes.length}
        shoppingItemsCount={shoppingItemsToBuyCount}
        stockAlerts={stockAlerts}
        onOpenUploadRecipe={handleOpenRecipeUpload}
        onOpenExport={() => setIsExportModalOpen(true)}
        onOpenAuth={() => setIsAuthModalOpen(true)}
      />

      {/* Cloud Sync Status Banner (Only for private views when in guest mode) */}
      {!user && activeTab !== 'recipes' && (
        <div className="bg-gradient-to-r from-[#123a59] via-[#123a59] to-[#f7a63b] text-white text-xs font-semibold px-4 py-2.5 shadow-sm print:hidden">
          <div className="max-w-7xl mx-auto w-full flex flex-col sm:flex-row items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CloudOff className="w-4 h-4 text-emerald-300 shrink-0" />
              <span>
                <strong>Modo Invitado:</strong> Estás usando tu despensa y plan local. Inicia sesión con Google para sincronizar tus datos privados en la nube.
              </span>
            </div>
            <button
              onClick={() => setIsAuthModalOpen(true)}
              className="inline-flex items-center gap-1.5 bg-white text-[#123a59] px-3 py-1 rounded-xl text-xs font-black hover:bg-[#f7a63b]/10 transition-colors shadow-xs active:scale-95 shrink-0"
            >
              <LogIn className="w-3.5 h-3.5 text-emerald-700" />
              <span>Conectar mi Cuenta</span>
            </button>
          </div>
        </div>
      )}

      {/* Cloud Connected Indicator (when logged in) */}
      {user && (
        <div className="bg-[#123a59]/5 border-b border-[#123a59]/10 text-[#123a59] text-[11px] font-medium px-4 py-1.5 print:hidden">
          <div className="max-w-7xl mx-auto w-full flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Cloud className="w-3.5 h-3.5 text-[#f7a63b]" />
              <span>Despensa, menú y compras sincronizados como <strong>{user.displayName || user.email}</strong></span>
            </span>
            <span className="text-[10px] text-[#123a59] font-bold bg-white px-2 py-0.5 rounded-full border border-[#123a59]/15 hidden sm:inline-block">
              Recetario Comunitario Público Activo
            </span>
          </div>
        </div>
      )}

      {/* Persistent Critical Alert Notification Strip (if depleted items exist) */}
      {stockAlerts.filter(a => a.status === 'agotado').length > 0 && activeTab !== 'alerts' && (
        <div className="bg-rose-600 text-white text-xs font-bold px-4 py-2 flex items-center justify-between shadow-xs print:hidden">
          <div className="max-w-7xl mx-auto w-full flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 text-rose-200" />
              <span>
                ¡Atención! Tienes {stockAlerts.filter(a => a.status === 'agotado').length} producto(s) totalmente agotados en tu despensa (0 stock).
              </span>
            </div>
            <button
              onClick={() => setActiveTab('alerts')}
              className="bg-white text-rose-800 px-3 py-1 rounded-lg text-xs font-black hover:bg-rose-50 transition-colors shrink-0"
            >
              Revisar Alertas
            </button>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {activeTab === 'recipes' && (
          <RecipeListView
            recipes={recipes}
            plannedRecipes={plannedRecipes}
            onTogglePlan={handleTogglePlan}
            onUpdatePlanServings={handleUpdatePlanServings}
            onViewRecipe={(recipe) => setSelectedRecipeForDetail(recipe)}
            onOpenUploadModal={handleOpenRecipeUpload}
            onDeleteRecipe={handleDeleteRecipe}
            onEditRecipe={handleEditRecipe}
          />
        )}

        {activeTab === 'planner' && (
          <PlannerView
            recipes={recipes}
            plannedRecipes={plannedRecipes}
            scheduledMeals={scheduledMeals}
            pantry={pantry}
            onUpdateServings={handleUpdatePlanServings}
            onUpdateFrequency={handleUpdateFrequency}
            onRemovePlan={handleRemovePlan}
            onViewRecipe={(recipe) => setSelectedRecipeForDetail(recipe)}
            onCookRecipe={handleTriggerCookModal}
            onAddScheduledMeal={handleAddScheduledMeal}
            onRemoveScheduledMeal={handleRemoveScheduledMeal}
            onUpdateScheduledServings={handleUpdateScheduledServings}
            onGoToRecipes={() => setActiveTab('recipes')}
            onGoToShopping={() => setActiveTab('shopping')}
          />
        )}

        {activeTab === 'shopping' && (
          <ShoppingListView
            shoppingList={shoppingList}
            plannedRecipes={plannedRecipes}
            recipes={recipes}
            pantry={pantry}
            deductPantryStock={deductPantryStock}
            onToggleDeductPantry={setDeductPantryStock}
            onToggleCheckItem={handleToggleCheckItem}
            onUpdateShoppingItemQuantity={handleUpdateShoppingItemQuantity}
            onUpdateShoppingItemUnit={handleUpdateShoppingItemUnit}
            onAddManualItem={handleAddManualItem}
            onRemoveShoppingItem={handleRemoveShoppingItem}
            onOpenExport={() => setIsExportModalOpen(true)}
            onDownloadPDF={() => generateShoppingListPDF(shoppingList, plannedRecipes, deductPantryStock)}
            onMarkItemPurchased={item => handleApplyPurchasesToPantry([item])}
            onApplyPurchasesToPantry={handleApplyPurchasesToPantry}
            onClearChecked={() => setCheckedIds({})}
          />
        )}

        {activeTab === 'pantry' && (
          <PantryView
            pantry={pantry}
            onUpdatePantryItemStock={handleUpdatePantryItemStock}
            onUpdatePantryThreshold={handleUpdatePantryThreshold}
            onAddPantryItem={handleAddPantryItem}
            onDeletePantryItem={handleDeletePantryItem}
            onDownloadPDF={() => generatePantryStockPDF(pantry, stockAlerts)}
            onAddItemToShopping={(name, qty, unit, cat) => {
              handleAddManualItem(name, qty, unit, cat);
              showToast(`"${name}" añadido a la lista de compras`, 'success');
            }}
          />
        )}

        {activeTab === 'alerts' && (
          <AlertsView
            alerts={stockAlerts}
            pantry={pantry}
            onAddAllAlertsToShopping={handleAddAllAlertsToShopping}
            onAddSingleAlertToShopping={(name, qty, unit, cat) => {
              handleAddManualItem(name, qty, unit, cat);
              showToast(`"${name}" añadido a la lista de compras`, 'success');
            }}
            onQuickRestock={handleQuickRestock}
            onGoToShopping={() => setActiveTab('shopping')}
          />
        )}
      </main>

      {/* Floating Toast Notification */}
      {toast && (
        <div className="fixed bottom-3 left-3 right-3 z-50 animate-fadeIn print:hidden sm:bottom-6 sm:left-auto sm:right-6">
          <div className={`px-4 py-3 rounded-2xl shadow-xl flex items-center gap-3 text-xs sm:text-sm font-bold border ${
            toast.type === 'success'
              ? 'bg-[#123a59] text-white border-[#123a59]'
              : toast.type === 'warn'
              ? 'bg-[#123a59] text-white border-[#f7a63b]'
              : 'bg-[#0d2a42] text-white border-[#123a59]'
          }`}>
            {toast.type === 'success' && <CheckCircle2 className="w-5 h-5 text-[#f7a63b] shrink-0" />}
            {toast.type === 'warn' && <AlertTriangle className="w-5 h-5 text-[#f7a63b] shrink-0" />}
            {toast.type === 'info' && <Info className="w-5 h-5 text-[#f7a63b] shrink-0" />}
            <span>{toast.message}</span>
            <button onClick={() => setToast(null)} className="text-white/60 hover:text-white ml-2">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Modals */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />

      <RecipeModal
        recipe={selectedRecipeForDetail}
        onClose={() => setSelectedRecipeForDetail(null)}
        pantry={pantry}
        plan={plannedRecipes.find(p => p.recipeId === selectedRecipeForDetail?.id)}
        onTogglePlan={handleTogglePlan}
        onUpdatePlanServings={handleUpdatePlanServings}
        onCookRecipe={(recipe, servings) => {
          setSelectedRecipeForDetail(null);
          handleTriggerCookModal(recipe, servings);
        }}
      />

      <RecipeUploadModal
        isOpen={isUploadModalOpen}
        onClose={handleCloseRecipeUpload}
        onSaveRecipe={handleSaveCustomRecipe}
        initialRecipe={recipeToEdit}
      />

      <CookModal
        recipe={cookModalRecipe?.recipe || null}
        initialServings={cookModalRecipe?.servings || 4}
        pantry={pantry}
        isOpen={!!cookModalRecipe}
        onClose={() => setCookModalRecipe(null)}
        onConfirmCook={handleConfirmCook}
      />

      <ExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        shoppingList={shoppingList}
        plannedRecipes={plannedRecipes}
        recipes={recipes}
        pantry={pantry}
        stockAlerts={stockAlerts}
        deductPantryStock={deductPantryStock}
        onImportBackup={(data) => {
          if (data.recipes) setRecipes(data.recipes);
          if (data.planned) setPlannedRecipes(data.planned);
          if (data.pantry) setPantry(data.pantry);
          if ((data as any).scheduledMeals) setScheduledMeals((data as any).scheduledMeals);
          showToast('¡Datos cargados correctamente desde el archivo compartido!', 'success');
        }}
      />

      {/* Dedicated Clean Printable Sheet for window.print() */}
      <div className="print-only p-8 text-black bg-white">
        <div className="border-b-2 border-black pb-4 mb-6">
          <h1 className="text-2xl font-black">GASTROPLAN - LISTA DE LA COMPRA</h1>
          <p className="text-xs text-gray-700 mt-1">
            Fecha: {new Date().toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
          <p className="text-xs text-gray-700">
            {plannedRecipes.length} recetas planificadas | Modo: {deductPantryStock ? 'Descontando despensa' : 'Cantidades completas'}
          </p>
        </div>

        <div className="space-y-6">
          {PANTRY_CATEGORIES.map(cat => {
            const items = shoppingList.filter(i => i.category === cat.name && i.toBuyQuantity > 0);
            if (items.length === 0) return null;

            return (
              <div key={cat.name} className="space-y-2">
                <h2 className="font-black text-sm uppercase tracking-wider border-b border-gray-400 pb-1">
                  {cat.name}
                </h2>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {items.map(item => (
                    <div key={item.id} className="flex items-center gap-2">
                      <span className="w-3.5 h-3.5 border border-black inline-block shrink-0" />
                      <span className="font-bold">{item.name}:</span>
                      <span>{item.toBuyQuantity} {formatUnit(item.unit)}</span>
                      {deductPantryStock && item.inPantryQuantity > 0 && (
                        <span className="text-gray-500 text-[10px]">({item.inPantryQuantity} {formatUnit(item.unit)} en casa)</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
