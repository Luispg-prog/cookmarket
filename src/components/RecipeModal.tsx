import React, { useState } from 'react';
import { X, Clock, Flame, Users, Check, Plus, PackageCheck, PackageX, AlertCircle } from 'lucide-react';
import { Recipe, PantryItem, PlannedRecipe } from '../types';
import { findPantryMatch, formatUnit } from '../utils/calculator';

interface RecipeModalProps {
  recipe: Recipe | null;
  onClose: () => void;
  pantry: PantryItem[];
  plan?: PlannedRecipe;
  onTogglePlan: (recipeId: string, servings: number) => void;
  onUpdatePlanServings: (recipeId: string, servings: number) => void;
  onCookRecipe: (recipe: Recipe, servings: number) => void;
}

export const RecipeModal: React.FC<RecipeModalProps> = ({
  recipe,
  onClose,
  pantry,
  plan,
  onTogglePlan,
  onUpdatePlanServings,
  onCookRecipe,
}) => {
  if (!recipe) return null;

  const isPlanned = !!plan;
  const [servings, setServings] = useState<number>(plan ? plan.servings : recipe.servings);

  const handleServingsChange = (val: number) => {
    const clamped = Math.max(1, Math.min(30, val));
    setServings(clamped);
    if (isPlanned) {
      onUpdatePlanServings(recipe.id, clamped);
    }
  };

  const scaleRatio = servings / Math.max(1, recipe.servings);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs animate-fadeIn overflow-y-auto">
      <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden border border-slate-100 my-8 max-h-[90vh] flex flex-col">
        {/* Header with image */}
        <div className="relative h-48 sm:h-64 bg-slate-100 shrink-0">
          {recipe.imageUrl ? (
            <img src={recipe.imageUrl} alt={recipe.title} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-tr from-emerald-600 to-teal-500 text-white font-extrabold text-2xl">
              {recipe.title}
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/30" />

          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/40 hover:bg-black/70 text-white flex items-center justify-center backdrop-blur-xs transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="absolute bottom-4 left-4 right-4 text-white">
            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
              <span className="text-[11px] font-bold uppercase tracking-wider bg-emerald-500 text-white px-2.5 py-0.5 rounded-full">
                {recipe.category}
              </span>
              <span className="text-[11px] font-semibold bg-white/20 backdrop-blur-xs text-white px-2.5 py-0.5 rounded-full flex items-center gap-1">
                <Clock className="w-3 h-3 text-amber-300" /> {recipe.prepTime} min
              </span>
              <span className="text-[11px] font-semibold bg-white/20 backdrop-blur-xs text-white px-2.5 py-0.5 rounded-full flex items-center gap-1">
                <Flame className="w-3 h-3 text-rose-300" /> {recipe.difficulty}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black drop-shadow-md">
              {recipe.title}
            </h2>
            {recipe.authorName && (
              <p className="text-xs text-emerald-200 font-medium mt-1">
                👨‍🍳 Compartida por {recipe.authorName}
              </p>
            )}
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-6 flex-1">
          <p className="text-sm text-slate-600 leading-relaxed">
            {recipe.description}
          </p>

          {/* Interactive Servings Bar */}
          <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-emerald-700" />
                <span className="font-bold text-slate-900 text-sm">
                  Ajustar comensales / porciones:
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-0.5">
                (Receta base diseñada para {recipe.servings} personas)
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => handleServingsChange(servings - 1)}
                className="w-9 h-9 rounded-xl bg-white border border-emerald-200 text-emerald-800 font-extrabold text-base hover:bg-emerald-100 flex items-center justify-center transition-colors shadow-xs"
              >
                -
              </button>
              <div className="text-center px-2">
                <span className="font-black text-xl text-emerald-900 block leading-none">
                  {servings}
                </span>
                <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">
                  personas
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleServingsChange(servings + 1)}
                className="w-9 h-9 rounded-xl bg-white border border-emerald-200 text-emerald-800 font-extrabold text-base hover:bg-emerald-100 flex items-center justify-center transition-colors shadow-xs"
              >
                +
              </button>
            </div>
          </div>

          {/* Scaled Ingredients with pantry status */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-slate-900 text-base">
                Ingredientes escalados ({recipe.ingredients.length})
              </h3>
              <span className="text-xs font-semibold text-slate-500">
                Disponibilidad en despensa
              </span>
            </div>

            <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200/80 overflow-hidden bg-slate-50/50">
              {recipe.ingredients.map((ing) => {
                const scaledQty = Number((ing.quantity * scaleRatio).toFixed(1));
                const pantryItem = findPantryMatch(ing.name, pantry);
                const hasPantry = !!pantryItem;
                const stock = pantryItem ? pantryItem.currentStock : 0;
                const hasEnough = hasPantry && stock >= scaledQty;

                return (
                  <div key={ing.id} className="p-3 bg-white flex items-center justify-between gap-3 text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                      <div>
                        <span className="font-semibold text-slate-900">{ing.name}</span>
                        <span className="text-xs text-slate-400 ml-1.5 hidden sm:inline">
                          ({ing.category})
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 text-right">
                      <span className="font-bold text-slate-900 bg-slate-100 px-2.5 py-1 rounded-lg text-xs">
                        {scaledQty} {formatUnit(ing.unit)}
                      </span>

                      {/* Pantry match badge */}
                      {hasEnough ? (
                        <span
                          title={`Tienes ${stock} ${formatUnit(ing.unit)} en tu despensa`}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full"
                        >
                          <PackageCheck className="w-3 h-3 text-emerald-600" />
                          <span className="hidden sm:inline">Disponible ({stock})</span>
                        </span>
                      ) : hasPantry && stock > 0 ? (
                        <span
                          title={`Tienes ${stock} ${formatUnit(ing.unit)} en despensa (faltan ${(scaledQty - stock).toFixed(1)})`}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full"
                        >
                          <AlertCircle className="w-3 h-3 text-amber-600" />
                          <span className="hidden sm:inline">Falta parte ({stock}/{scaledQty})</span>
                        </span>
                      ) : (
                        <span
                          title="No tienes en despensa o está agotado"
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-full"
                        >
                          <PackageX className="w-3 h-3 text-rose-500" />
                          <span className="hidden sm:inline">Comprar</span>
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Instructions */}
          {recipe.instructions && recipe.instructions.length > 0 && (
            <div>
              <h3 className="font-bold text-slate-900 text-base mb-3">
                Pasos de preparación
              </h3>
              <ol className="space-y-2.5">
                {recipe.instructions.map((step, idx) => (
                  <li key={idx} className="flex gap-3 text-sm text-slate-700 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
                    <span className="font-black text-emerald-600 text-base shrink-0 w-6">
                      {idx + 1}.
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>

        {/* Footer actions */}
        <div className="p-4 sm:p-5 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          <button
            onClick={() => onCookRecipe(recipe, servings)}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm text-amber-900 bg-amber-100 hover:bg-amber-200 border border-amber-300 transition-colors shadow-2xs"
          >
            🍳 ¡Ya cociné esta receta! (Descontar de despensa)
          </button>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={onClose}
              className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-200 transition-colors"
            >
              Cerrar
            </button>
            <button
              onClick={() => onTogglePlan(recipe.id, servings)}
              className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold shadow-md transition-all ${
                isPlanned
                  ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                  : 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-emerald-200'
              }`}
            >
              {isPlanned ? (
                <>
                  <Check className="w-4 h-4 stroke-[3]" />
                  <span>En el Plan ({plan?.servings}p)</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  <span>Añadir al Plan ({servings}p)</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
