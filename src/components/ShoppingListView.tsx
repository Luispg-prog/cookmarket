import React, { useState } from 'react';
import { 
  ShoppingCart, 
  Share2, 
  CheckCircle2, 
  Plus, 
  RotateCcw, 
  Check, 
  Package, 
  Sliders, 
  Eye, 
  EyeOff, 
  Trash2, 
  PackagePlus,
  AlertCircle,
  Download,
  Lock,
  LogIn
} from 'lucide-react';
import { ShoppingItem, PantryCategory, PlannedRecipe, Recipe, PantryItem } from '../types';
import { PANTRY_CATEGORIES } from '../data/initialData';
import { useAuth } from '../context/AuthContext';
import confetti from 'canvas-confetti';
import { normalizeUnit } from '../utils/calculator';

interface ShoppingListViewProps {
  shoppingList: ShoppingItem[];
  plannedRecipes: PlannedRecipe[];
  recipes: Recipe[];
  pantry: PantryItem[];
  deductPantryStock: boolean;
  onToggleDeductPantry: (val: boolean) => void;
  onToggleCheckItem: (id: string) => void;
  onUpdateShoppingItemQuantity: (id: string, quantity: number) => void;
  onUpdateShoppingItemUnit: (id: string, unit: string) => void;
  onAddManualItem: (name: string, quantity: number, unit: string, category: PantryCategory) => void;
  onRemoveShoppingItem: (id: string) => void;
  onOpenExport: () => void;
  onDownloadPDF?: () => void;
  onMarkItemPurchased: (item: ShoppingItem) => void;
  onApplyPurchasesToPantry: (boughtItems: ShoppingItem[]) => void;
  onClearChecked: () => void;
  onOpenAuth?: () => void;
}

export const ShoppingListView: React.FC<ShoppingListViewProps> = ({
  shoppingList,
  plannedRecipes,
  recipes,
  pantry,
  deductPantryStock,
  onToggleDeductPantry,
  onToggleCheckItem,
  onUpdateShoppingItemQuantity,
  onUpdateShoppingItemUnit,
  onAddManualItem,
  onRemoveShoppingItem,
  onOpenExport,
  onDownloadPDF,
  onMarkItemPurchased,
  onApplyPurchasesToPantry,
  onClearChecked,
  onOpenAuth,
}) => {
  const { user } = useAuth();
  const [showCovered, setShowCovered] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);

  // Form for manual item
  const [manualName, setManualName] = useState('');
  const [manualQty, setManualQty] = useState(1);
  const [manualUnit, setManualUnit] = useState('unidades');
  const [manualCategory, setManualCategory] = useState<PantryCategory>('Otros');

  // Unregistered user sees strictly 3 items in the shopping list
  const effectiveShoppingList = !user ? shoppingList.slice(0, 3) : shoppingList;

  const toBuyList = effectiveShoppingList.filter(item => item.toBuyQuantity > 0);
  const coveredList = effectiveShoppingList.filter(item => item.toBuyQuantity === 0 && item.neededQuantity > 0);

  const checkedItems = toBuyList.filter(i => i.checked);
  const progressPercent = toBuyList.length > 0 ? Math.round((checkedItems.length / toBuyList.length) * 100) : 0;

  // Group toBuy items by category
  const categoriesPresent = Array.from(new Set(toBuyList.map(i => i.category)));

  const getUnitOptions = (unit: string) => {
    const normalized = normalizeUnit(unit);
    if (normalized === 'gr' || normalized === 'kg') {
      return [
        { value: 'gr', label: 'gr' },
        { value: 'kg', label: 'kg' }
      ];
    }
    if (normalized === 'ml' || normalized === 'L') {
      return [
        { value: 'ml', label: 'ml' },
        { value: 'L', label: 'L' }
      ];
    }
    return [{ value: unit, label: unit }];
  };

  const handleCreateManualItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      if (onOpenAuth) onOpenAuth();
      return;
    }
    if (!manualName.trim()) return;
    onAddManualItem(manualName.trim(), Math.max(0.1, manualQty), manualUnit, manualCategory);
    setManualName('');
    setManualQty(1);
    setShowAddModal(false);
  };

  const handleFinishShopping = () => {
    if (!user) {
      if (onOpenAuth) onOpenAuth();
      return;
    }
    if (checkedItems.length === 0) return;
    try {
      confetti({
        particleCount: 100,
        spread: 80,
        origin: { y: 0.6 }
      });
    } catch {}

    onApplyPurchasesToPantry(checkedItems);
  };

  const handleMarkItemPurchased = (item: ShoppingItem) => {
    if (!user) {
      if (onOpenAuth) onOpenAuth();
      return;
    }

    onMarkItemPurchased(item);
  };

  return (
    <div className="space-y-6">
      {/* Guest Lock Notification Banner */}
      {!user && (
        <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-3xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-sm">
              <Lock className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-black uppercase tracking-wider text-amber-900 bg-amber-200/80 px-2.5 py-0.5 rounded-full">
                  Modo Muestra (3 Productos)
                </span>
              </div>
              <h3 className="font-extrabold text-slate-900 text-sm sm:text-base mt-1">
                Solo 3 Productos Visibles para Usuarios No Registrados
              </h3>
              <p className="text-xs text-amber-800 mt-0.5">
                Debes registrarte o iniciar sesión con Google para ver la lista de compras completa calculada para todas tus recetas del mes y sincronizar tus compras con la despensa.
              </p>
            </div>
          </div>
          {onOpenAuth && (
            <button
              onClick={onOpenAuth}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-2xl text-xs sm:text-sm font-bold shadow-md shadow-amber-300/40 transition-all shrink-0 active:scale-95"
            >
              <LogIn className="w-4 h-4" />
              <span>Registrarme con Google</span>
            </button>
          )}
        </div>
      )}

      {/* Header Banner */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-7 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div>
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                Lista Inteligente
              </span>
              <span className="text-xs text-slate-400">•</span>
              <span className="text-xs text-slate-500 font-medium">
                {!user ? '3 artículos de muestra' : `${plannedRecipes.length} recetas planificadas`}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Lista de la Compra
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Ingredientes combinados y escalados según el número de comensales.
            </p>
          </div>

          {/* Master Pantry Deduction Toggle */}
          <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3.5 sm:p-4 flex items-center gap-4 shrink-0">
            <div className="flex-1">
              <div className="flex items-center gap-1.5 font-bold text-slate-900 text-xs sm:text-sm">
                <Package className="w-4 h-4 text-emerald-600" />
                <span>Descontar lo que tengo en despensa</span>
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5 max-w-xs">
                {deductPantryStock
                  ? 'Activo: Comprarás solo la diferencia que falta en casa.'
                  : 'Desactivado: Comprarás la cantidad íntegra de las recetas.'}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onToggleDeductPantry(!deductPantryStock)}
              className={`relative inline-flex h-7 w-13 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-hidden ${
                deductPantryStock ? 'bg-emerald-600' : 'bg-slate-300'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                  deductPantryStock ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Action toolbar & Progress */}
        <div className="mt-6 pt-5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          {/* Progress bar */}
          <div className="flex-1 max-w-md">
            <div className="flex items-center justify-between text-xs font-bold mb-1.5">
              <span className="text-slate-700">Progreso en el supermercado:</span>
              <span className="text-emerald-700 font-extrabold">
                {checkedItems.length} de {toBuyList.length} ({progressPercent}%)
              </span>
            </div>
            <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-300 rounded-full"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Quick buttons */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
            >
              <Plus className="w-4 h-4 text-emerald-600" />
              <span>Añadir Producto Extra</span>
            </button>

            {onDownloadPDF && (
              <button
                type="button"
                onClick={onDownloadPDF}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 transition-colors shadow-2xs active:scale-95"
              >
                <Download className="w-4 h-4 text-emerald-400" />
                <span>Descargar PDF</span>
              </button>
            )}

            <button
              onClick={onOpenExport}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition-colors shadow-2xs"
            >
              <Share2 className="w-4 h-4" />
              <span>Compartir / Más</span>
            </button>

            {checkedItems.length > 0 && (
              <button
                onClick={handleFinishShopping}
                title="Suma todos los productos marcados como comprados a tu despensa"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 shadow-md shadow-emerald-200 transition-all active:scale-95"
              >
                <PackagePlus className="w-4 h-4" />
                <span>Guardar comprados en despensa</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Empty State */}
      {toBuyList.length === 0 && coveredList.length === 0 && (
        <div className="bg-white rounded-3xl border border-dashed border-slate-300 p-12 text-center max-w-lg mx-auto space-y-3">
          <div className="w-16 h-16 rounded-3xl bg-slate-100 text-slate-400 mx-auto flex items-center justify-center">
            <ShoppingCart className="w-8 h-8" />
          </div>
          <h3 className="font-extrabold text-slate-800 text-base">
            Tu lista de compras está vacía
          </h3>
          <p className="text-slate-500 text-xs">
            Selecciona recetas en el recetario para autogenerar todos los ingredientes que necesitas.
          </p>
        </div>
      )}

      {/* Main List Grouped by Supermarket Aisle / Category */}
      {categoriesPresent.map(categoryName => {
        const catConfig = PANTRY_CATEGORIES.find(c => c.name === categoryName);
        const itemsInCat = toBuyList.filter(i => i.category === categoryName);

        return (
          <div key={categoryName} className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
            {/* Category Section Header */}
            <div className={`px-4 py-3 border-b flex items-center justify-between ${catConfig?.bg || 'bg-slate-50 border-slate-200'}`}>
              <div className="flex items-center gap-2">
                <span className={`font-black text-sm tracking-tight ${catConfig?.color || 'text-slate-800'}`}>
                  {categoryName}
                </span>
                <span className="text-[11px] font-bold bg-white/80 px-2 py-0.5 rounded-full text-slate-600 border border-slate-200/60">
                  {itemsInCat.length}
                </span>
              </div>
            </div>

            {/* Category Items */}
            <div className="divide-y divide-slate-100">
              {itemsInCat.map(item => (
                <div
                  key={item.id}
                  onClick={() => onToggleCheckItem(item.id)}
                  className={`p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer select-none transition-colors ${
                    item.checked ? 'bg-slate-50/70 opacity-60' : 'hover:bg-slate-50/60 bg-white'
                  }`}
                >
                  {/* Left: Checkbox & Name */}
                  <div className="flex items-start sm:items-center gap-3 min-w-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleCheckItem(item.id);
                      }}
                      className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors shrink-0 mt-0.5 sm:mt-0 ${
                        item.checked
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : 'border-slate-300 bg-white hover:border-emerald-500'
                      }`}
                    >
                      {item.checked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </button>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`font-bold text-sm sm:text-base ${
                            item.checked ? 'line-through text-slate-400' : 'text-slate-900'
                          }`}
                        >
                          {item.name}
                        </span>

                        {item.isManual && (
                          <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-semibold">
                            Manual
                          </span>
                        )}
                      </div>

                      {/* Origin recipes pill & breakdown */}
                      <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5 flex-wrap">
                        {item.sourceRecipes.length > 0 && (
                          <span className="text-[11px] text-slate-500">
                            Para: {item.sourceRecipes.map(r => `${r.recipeTitle} (${r.portionCount}p)`).join(', ')}
                          </span>
                        )}

                        {deductPantryStock && item.inPantryQuantity > 0 && (
                          <span className="text-[11px] text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded font-medium">
                            Total receta: {item.neededQuantity} {item.unit} | Tienes {item.inPantryQuantity} {item.unit} en despensa
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right: To Buy Quantity & Remove item */}
                  <div className="flex w-full sm:w-auto items-center justify-between sm:justify-start gap-3 shrink-0">
                    <div className="text-right">
                      <div className="text-[10px] uppercase tracking-wide text-slate-500 font-bold">
                        {deductPantryStock ? 'Comprar' : 'Necesario'}
                      </div>

                      <div className="flex items-center gap-1.5 mt-1">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onUpdateShoppingItemQuantity(item.id, item.toBuyQuantity - 1);
                          }}
                          className="w-6 h-6 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm flex items-center justify-center"
                          aria-label={`Disminuir cantidad de ${item.name}`}
                        >
                          -
                        </button>
                        <div className="flex items-center gap-1">
                          <input
                            type="number"
                            min={0}
                            step="any"
                            value={item.toBuyQuantity}
                            onClick={(e) => e.stopPropagation()}
                            onChange={(e) => {
                              const nextValue = Number(e.target.value) || 0;
                              onUpdateShoppingItemQuantity(item.id, nextValue);
                            }}
                            onKeyDown={(e) => e.stopPropagation()}
                            className="w-16 px-1.5 py-1 text-center text-sm font-extrabold text-slate-900 rounded-md border border-slate-200 bg-white focus:ring-2 focus:ring-[#123a59]/20 focus:outline-none"
                          />
                          <select
                            value={item.unit}
                            onClick={(e) => e.stopPropagation()}
                            onChange={(e) => onUpdateShoppingItemUnit(item.id, e.target.value)}
                            aria-label={`Unidad de medida para ${item.name}`}
                            className="max-w-20 rounded-md border border-slate-200 bg-white px-1.5 py-1 text-xs font-semibold text-slate-700 focus:ring-2 focus:ring-[#123a59]/20 focus:outline-none"
                          >
                            {getUnitOptions(item.unit).map(unit => (
                              <option key={unit.value} value={unit.value}>{unit.label}</option>
                            ))}
                          </select>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onUpdateShoppingItemQuantity(item.id, item.toBuyQuantity + 1);
                          }}
                          className="w-6 h-6 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm flex items-center justify-center"
                          aria-label={`Aumentar cantidad de ${item.name}`}
                        >
                          +
                        </button>
                      </div>

                      {deductPantryStock && item.inPantryQuantity > 0 && (
                        <div className="text-[10px] text-emerald-700 font-bold mt-0.5">
                          En casa: {item.inPantryQuantity} {item.unit}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleMarkItemPurchased(item);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-[11px] font-bold text-white transition-colors hover:bg-emerald-700"
                        title={`Marcar ${item.name} como comprado y añadirlo a la despensa`}
                        aria-label={`Marcar ${item.name} como comprado y añadirlo a la despensa`}
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>Comprado</span>
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onRemoveShoppingItem(item.id);
                        }}
                        className="text-slate-300 hover:text-rose-500 p-1"
                        title={`Eliminar ${item.name} de la lista`}
                        aria-label={`Eliminar ${item.name} de la lista`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}

      {!user && (
        <div
          onClick={onOpenAuth}
          className="cursor-pointer rounded-2xl border-2 border-dashed border-amber-300 bg-amber-50/60 hover:bg-amber-100/70 p-6 flex flex-col sm:flex-row items-center justify-between gap-4 transition-all"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-amber-200 text-amber-800 flex items-center justify-center shrink-0">
              <Lock className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-amber-800 bg-amber-200/80 px-2 py-0.5 rounded-full">
                Vista de Muestra
              </span>
              <h4 className="font-extrabold text-slate-900 text-sm mt-1">
                + Más Ingredientes Ocultos para Usuarios No Registrados
              </h4>
              <p className="text-xs text-slate-600 mt-0.5 max-w-lg">
                Inicia sesión gratis para ver todos los ingredientes calculados para tu plan del mes completo y exportar la lista en PDF o WhatsApp.
              </p>
            </div>
          </div>
          <button
            onClick={onOpenAuth}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold shadow-xs shrink-0"
          >
            <LogIn className="w-4 h-4" />
            <span>Desbloquear Lista Completa</span>
          </button>
        </div>
      )}

      {/* Covered Items Section (Items with 0 to buy because pantry has enough!) */}
      {deductPantryStock && coveredList.length > 0 && (
        <div className="bg-slate-50 rounded-2xl border border-slate-200/80 p-4 space-y-3">
          <button
            onClick={() => setShowCovered(!showCovered)}
            className="w-full flex items-center justify-between text-xs sm:text-sm font-bold text-slate-700"
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>
                Ya cubierto en tu despensa ({coveredList.length} productos que NO hace falta comprar)
              </span>
            </div>
            <span className="text-xs text-emerald-700 hover:underline">
              {showCovered ? 'Ocultar' : 'Mostrar'}
            </span>
          </button>

          {showCovered && (
            <div className="divide-y divide-slate-200/60 rounded-xl bg-white border border-slate-200/60 overflow-hidden text-xs">
              {coveredList.map(item => (
                <div key={item.id} className="p-3 flex items-center justify-between">
                  <div>
                    <span className="font-bold text-slate-800">{item.name}</span>
                    <span className="text-slate-400 ml-2">({item.category})</span>
                  </div>
                  <div className="text-right text-slate-600">
                    <span className="font-semibold">Receta: {item.neededQuantity} {item.unit}</span>
                    <span className="text-emerald-700 font-bold ml-2">
                      (En stock: {item.inPantryQuantity} {item.unit})
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Modal for adding extra manual product */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl border border-slate-100 p-5 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-extrabold text-slate-900 text-base">
                Añadir Producto Extra a la Compra
              </h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-700">
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateManualItem} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Nombre del Producto *
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  value={manualName}
                  onChange={e => setManualName(e.target.value)}
                  placeholder="Ej: Papel higiénico, Leche desnatada, Café..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Cantidad
                  </label>
                  <input
                    type="number"
                    step="any"
                    min={0.1}
                    required
                    value={manualQty}
                    onChange={e => setManualQty(parseFloat(e.target.value) || 1)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Unidad
                  </label>
                  <select
                    value={manualUnit}
                    onChange={e => setManualUnit(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-white"
                  >
                    <option value="gr">gr</option>
                    <option value="kg">kg</option>
                    <option value="ml">ml</option>
                    <option value="L">L (litros)</option>
                    <option value="unidades">unidades</option>
                    <option value="dientes">dientes</option>
                    <option value="cucharadas">cucharadas</option>
                    <option value="cucharaditas">cucharaditas</option>
                    <option value="latas">latas</option>
                    <option value="paquetes">paquetes</option>
                    <option value="pizca">pizca</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Pasillo / Categoría
                </label>
                <select
                  value={manualCategory}
                  onChange={e => setManualCategory(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-white"
                >
                  {PANTRY_CATEGORIES.map(cat => (
                    <option key={cat.name} value={cat.name}>{cat.name}</option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-md shadow-emerald-200"
                >
                  Añadir a la Lista
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
