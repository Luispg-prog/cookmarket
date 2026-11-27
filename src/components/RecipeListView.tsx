import React, { useState } from 'react';
import { Search, Plus, Filter, Sparkles, ChefHat, Check, Lock, LogIn, ArrowRight } from 'lucide-react';
import { Recipe, PlannedRecipe } from '../types';
import { SAMPLE_UNREGISTERED_RECIPE_IDS } from '../data/initialData';
import { useAuth } from '../context/AuthContext';
import { RecipeCard } from './RecipeCard';

interface RecipeListViewProps {
  recipes: Recipe[];
  plannedRecipes: PlannedRecipe[];
  onTogglePlan: (recipeId: string, servings: number) => void;
  onUpdatePlanServings: (recipeId: string, servings: number) => void;
  onViewRecipe: (recipe: Recipe) => void;
  onOpenUploadModal: () => void;
  onDeleteRecipe: (recipeId: string) => void;
  onEditRecipe: (recipe: Recipe) => void;
  onOpenAuth?: () => void;
}

export const RecipeListView: React.FC<RecipeListViewProps> = ({
  recipes,
  plannedRecipes,
  onTogglePlan,
  onUpdatePlanServings,
  onViewRecipe,
  onOpenUploadModal,
  onDeleteRecipe,
  onEditRecipe,
  onOpenAuth,
}) => {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [filterPlannedOnly, setFilterPlannedOnly] = useState(false);

  // If unregistered, strictly show only sample recipes present in the plan
  const baseRecipes = !user 
    ? recipes.filter(r => SAMPLE_UNREGISTERED_RECIPE_IDS.includes(r.id))
    : recipes;

  const filteredRecipes = baseRecipes.filter(r => {
    const matchesSearch =
      r.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.ingredients.some(i => i.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      r.tags.some(t => t.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesCategory = selectedCategory === 'all' || r.category === selectedCategory;

    const isPlanned = plannedRecipes.some(p => p.recipeId === r.id);
    const matchesPlanned = filterPlannedOnly ? isPlanned : true;

    return matchesSearch && matchesCategory && matchesPlanned;
  });

  const categories = ['all', 'Almuerzo', 'Cena', 'Plato único', 'Desayuno', 'Postre'];

  const handleUploadClick = () => {
    if (!user && onOpenAuth) {
      onOpenAuth();
    } else {
      onOpenUploadModal();
    }
  };

  return (
    <div className="space-y-6">
      {/* Hero / Header */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-7 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                Libro de Cocina
              </span>
              <span className="text-xs text-slate-400">•</span>
              <span className="text-xs text-slate-500 font-medium">
                {!user ? 'Modo Muestra (2 recetas de ejemplo del plan)' : `${recipes.length} recetas comunitarias completas`}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Recetario y Planificación
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl">
              {!user
                ? 'Como usuario invitado puedes ver las recetas de ejemplo incluidas en el plan. Para acceder a todo el recetario y subir tus platos, inicia sesión gratis con Google.'
                : 'Selecciona las comidas que prepararás este mes o sube tus propias recetas familiares. GastroPlan creará tu lista de compras perfecta.'}
            </p>
          </div>

          <button
            onClick={handleUploadClick}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm shadow-md shadow-emerald-200 transition-all self-start sm:self-auto active:scale-95 shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Subir Nueva Receta</span>
          </button>
        </div>

        {/* Guest Lock Notification Banner */}
        {!user && (
          <div className="mt-5 p-4 rounded-2xl bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-xs">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-amber-950">
                  Acceso Limitado de Invitado
                </h4>
                <p className="text-xs text-amber-800 mt-0.5">
                  Solo puedes ver las recetas de muestra vinculadas al plan de ejemplo ({SAMPLE_UNREGISTERED_RECIPE_IDS.length} recetas). Regístrate gratis para ver el recetario completo.
                </p>
              </div>
            </div>
            {onOpenAuth && (
              <button
                onClick={onOpenAuth}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors shrink-0"
              >
                <LogIn className="w-4 h-4" />
                <span>Registrarme con Google</span>
              </button>
            )}
          </div>
        )}

        {/* Filter Toolbar */}
        <div className="mt-6 pt-5 border-t border-slate-100 flex flex-col sm:flex-row gap-3">
          {/* Search bar */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Buscar por plato o ingrediente..."
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 hover:bg-white rounded-2xl border border-slate-200 text-xs sm:text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none transition-colors"
            />
          </div>

          {/* Category Badges */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                  selectedCategory === cat
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat === 'all' ? 'Todas' : cat}
              </button>
            ))}
          </div>

          {/* Toggle planned only */}
          <button
            onClick={() => setFilterPlannedOnly(!filterPlannedOnly)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-colors shrink-0 ${
              filterPlannedOnly
                ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Check className={`w-3.5 h-3.5 ${filterPlannedOnly ? 'text-emerald-600 stroke-[3]' : 'text-slate-400'}`} />
            <span>Solo en mi plan</span>
          </button>
        </div>
      </div>

      {/* Grid of Recipes */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredRecipes.map(recipe => (
          <RecipeCard
            key={recipe.id}
            recipe={recipe}
            plan={plannedRecipes.find(p => p.recipeId === recipe.id)}
            onTogglePlan={onTogglePlan}
            onUpdatePlanServings={onUpdatePlanServings}
            onViewDetails={onViewRecipe}
            onDeleteRecipe={onDeleteRecipe}
            onEditRecipe={user && recipe.isCustom && recipe.authorId === user.uid ? onEditRecipe : undefined}
          />
        ))}

        {/* Locked Placeholder Card for Unregistered Users */}
        {!user && (
          <div 
            onClick={onOpenAuth}
            className="group cursor-pointer rounded-2xl border-2 border-dashed border-amber-300 bg-amber-50/50 hover:bg-amber-100/60 p-6 flex flex-col items-center justify-center text-center gap-3 transition-all duration-200 min-h-[300px]"
          >
            <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Lock className="w-7 h-7" />
            </div>
            <div>
              <span className="text-[11px] font-black uppercase tracking-wider text-amber-800 bg-amber-200/80 px-2.5 py-0.5 rounded-full">
                Contenido Bloqueado
              </span>
              <h3 className="font-extrabold text-slate-900 text-base mt-2">
                + Más Recetas Comunitarias
              </h3>
              <p className="text-xs text-slate-600 max-w-xs mt-1">
                Curry de pollo, Salmón al horno, Lentejas estofadas, Espaguetis boloñesa y más platos disponibles.
              </p>
            </div>
            <button
              onClick={onOpenAuth}
              className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shadow-xs"
            >
              <LogIn className="w-4 h-4" />
              <span>Registrarme para Ver Todas</span>
            </button>
          </div>
        )}
      </div>

      {filteredRecipes.length === 0 && (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-12 text-center max-w-md mx-auto space-y-3">
          <div className="w-16 h-16 rounded-3xl bg-slate-100 text-slate-400 mx-auto flex items-center justify-center">
            <ChefHat className="w-8 h-8" />
          </div>
          <h3 className="font-extrabold text-slate-800 text-base">
            No se encontraron recetas
          </h3>
          <p className="text-slate-500 text-xs">
            Prueba a cambiar el término de búsqueda o quitar los filtros activos.
          </p>
        </div>
      )}
    </div>
  );
};
