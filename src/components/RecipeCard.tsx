import React, { useState } from 'react';
import { Clock, Users, Flame, Check, Plus, BookOpen, Trash2, Pencil } from 'lucide-react';
import { Recipe, PlannedRecipe } from '../types';

interface RecipeCardProps {
  recipe: Recipe;
  plan?: PlannedRecipe;
  onTogglePlan: (recipeId: string, servings: number) => void;
  onUpdatePlanServings: (recipeId: string, servings: number) => void;
  onViewDetails: (recipe: Recipe) => void;
  onDeleteRecipe?: (recipeId: string) => void;
  onEditRecipe?: (recipe: Recipe) => void;
}

export const RecipeCard: React.FC<RecipeCardProps> = ({
  recipe,
  plan,
  onTogglePlan,
  onUpdatePlanServings,
  onViewDetails,
  onDeleteRecipe,
  onEditRecipe,
}) => {
  const isPlanned = !!plan;
  const [selectedServings, setSelectedServings] = useState<number>(plan ? plan.servings : recipe.servings);

  const handlePortionChange = (newVal: number) => {
    const val = Math.max(1, Math.min(24, newVal));
    setSelectedServings(val);
    if (isPlanned) {
      onUpdatePlanServings(recipe.id, val);
    }
  };

  return (
    <div className="group bg-white rounded-2xl border border-slate-200/80 hover:border-emerald-300 shadow-xs hover:shadow-md transition-all duration-300 flex flex-col overflow-hidden">
      {/* Image & Header Badges */}
      <div className="relative h-44 sm:h-48 overflow-hidden bg-slate-100 cursor-pointer" onClick={() => onViewDetails(recipe)}>
        {recipe.imageUrl ? (
          <img
            src={recipe.imageUrl}
            alt={recipe.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-emerald-100 to-teal-50 text-emerald-700 font-bold text-lg">
            🍽️ {recipe.title}
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider bg-white/90 backdrop-blur-md text-slate-800 px-2.5 py-1 rounded-full shadow-xs">
            {recipe.category}
          </span>
          {isPlanned && (
            <span className="text-[11px] font-bold bg-emerald-600 text-white px-2.5 py-1 rounded-full shadow-md flex items-center gap-1 animate-fadeIn">
              <Check className="w-3 h-3 stroke-[3]" /> En el Plan
            </span>
          )}
        </div>

        {/* Bottom meta stats on photo */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white text-xs font-semibold drop-shadow-sm">
          <span className="flex items-center gap-1 bg-black/40 backdrop-blur-xs px-2 py-0.5 rounded-lg">
            <Clock className="w-3.5 h-3.5 text-amber-300" />
            {recipe.prepTime} min
          </span>
          <span className="flex items-center gap-1 bg-black/40 backdrop-blur-xs px-2 py-0.5 rounded-lg">
            <Flame className="w-3.5 h-3.5 text-rose-300" />
            {recipe.difficulty}
          </span>
        </div>
      </div>

      {/* Body Content */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3
              onClick={() => onViewDetails(recipe)}
              className="font-bold text-slate-900 text-base sm:text-lg hover:text-emerald-700 transition-colors line-clamp-1 cursor-pointer"
            >
              {recipe.title}
            </h3>
            {(onEditRecipe || (recipe.isCustom && onDeleteRecipe)) && (
              <div className="flex items-center shrink-0">
                {onEditRecipe && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onEditRecipe(recipe);
                    }}
                    title="Editar receta propia"
                    aria-label={`Editar receta ${recipe.title}`}
                    className="text-slate-400 hover:text-emerald-700 p-1 rounded-lg hover:bg-emerald-50 transition-colors"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                )}
                {recipe.isCustom && onDeleteRecipe && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteRecipe(recipe.id);
                    }}
                    title="Eliminar receta propia"
                    aria-label={`Eliminar receta ${recipe.title}`}
                    className="text-slate-400 hover:text-rose-600 p-1 rounded-lg hover:bg-rose-50 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}
          </div>
          <p className="text-xs text-slate-500 line-clamp-2 mt-1 leading-relaxed">
            {recipe.description}
          </p>
          {recipe.authorName && (
            <p className="text-[11px] font-medium text-emerald-700 mt-1 flex items-center gap-1">
              <span>👨‍🍳 Por {recipe.authorName}</span>
            </p>
          )}
        </div>

        {/* Tags */}
        {recipe.tags && recipe.tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {recipe.tags.slice(0, 3).map((tag, idx) => (
              <span key={idx} className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md font-medium">
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* Servings scaler control */}
        <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
            <Users className="w-4 h-4 text-emerald-600" />
            <span>Comensales:</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handlePortionChange(selectedServings - 1)}
              className="w-7 h-7 rounded-lg bg-white border border-slate-200 text-slate-700 font-bold hover:bg-slate-100 active:bg-slate-200 flex items-center justify-center transition-colors shadow-2xs"
            >
              -
            </button>
            <span className="font-bold text-sm text-slate-900 w-6 text-center">
              {selectedServings}
            </span>
            <button
              type="button"
              onClick={() => handlePortionChange(selectedServings + 1)}
              className="w-7 h-7 rounded-lg bg-white border border-slate-200 text-slate-700 font-bold hover:bg-slate-100 active:bg-slate-200 flex items-center justify-center transition-colors shadow-2xs"
            >
              +
            </button>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-5 gap-2 pt-1">
          <button
            onClick={() => onViewDetails(recipe)}
            className="col-span-2 inline-flex items-center justify-center gap-1 text-xs font-semibold py-2 px-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Ver receta</span>
          </button>

          <button
            onClick={() => onTogglePlan(recipe.id, selectedServings)}
            className={`col-span-3 inline-flex items-center justify-center gap-1 text-xs font-bold py-2 px-3 rounded-xl transition-all shadow-xs ${
              isPlanned
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-300 hover:bg-emerald-100'
                : 'bg-emerald-600 text-white hover:bg-emerald-700 active:scale-98 shadow-emerald-200'
            }`}
          >
            {isPlanned ? (
              <>
                <Check className="w-3.5 h-3.5 stroke-[3]" />
                <span>En Plan ({plan?.servings}p)</span>
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" />
                <span>Añadir al Plan</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
