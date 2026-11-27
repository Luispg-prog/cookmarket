import React, { useState } from 'react';
import { X, CalendarDays, Users, Check, Search, ChefHat } from 'lucide-react';
import { Recipe, DayOfWeek, MealTime, WeekNumber, ScheduledMeal } from '../types';
import { DAYS_OF_WEEK, MEAL_TIMES } from '../data/initialData';

interface ScheduleMealModalProps {
  isOpen: boolean;
  onClose: () => void;
  recipes: Recipe[];
  initialWeek?: WeekNumber;
  initialDay?: DayOfWeek;
  initialMealTime?: MealTime;
  editingMeal?: ScheduledMeal | null;
  onSaveMeal: (meal: Omit<ScheduledMeal, 'id'>, idToUpdate?: string) => void;
}

export const ScheduleMealModal: React.FC<ScheduleMealModalProps> = ({
  isOpen,
  onClose,
  recipes,
  initialWeek = 1,
  initialDay = 'Lunes',
  initialMealTime = 'Almuerzo',
  editingMeal,
  onSaveMeal,
}) => {
  if (!isOpen) return null;

  const [selectedRecipeId, setSelectedRecipeId] = useState<string>(
    editingMeal ? editingMeal.recipeId : recipes[0]?.id || ''
  );
  const [week, setWeek] = useState<WeekNumber>(editingMeal ? editingMeal.week : initialWeek);
  const [day, setDay] = useState<DayOfWeek>(editingMeal ? editingMeal.day : initialDay);
  const [mealTime, setMealTime] = useState<MealTime>(editingMeal ? editingMeal.mealTime : initialMealTime);

  const selectedRecipe = recipes.find(r => r.id === selectedRecipeId) || recipes[0];
  const [servings, setServings] = useState<number>(
    editingMeal ? editingMeal.servings : selectedRecipe ? selectedRecipe.servings : 4
  );
  const [notes, setNotes] = useState<string>(editingMeal?.notes || '');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredRecipes = recipes.filter(r =>
    r.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSelectRecipe = (rec: Recipe) => {
    setSelectedRecipeId(rec.id);
    if (!editingMeal) {
      setServings(rec.servings);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRecipeId) return;

    onSaveMeal(
      {
        recipeId: selectedRecipeId,
        week,
        day,
        mealTime,
        servings: Math.max(1, servings),
        notes: notes.trim() || undefined,
        cooked: editingMeal ? editingMeal.cooked : false,
      },
      editingMeal ? editingMeal.id : undefined
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs animate-fadeIn overflow-y-auto">
      <div className="bg-white w-full max-w-xl rounded-3xl shadow-2xl overflow-hidden border border-slate-100 my-8 flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="p-5 bg-gradient-to-r from-emerald-600 to-teal-600 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center backdrop-blur-xs">
              <CalendarDays className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-black leading-tight">
                {editingMeal ? 'Editar Comida Programada' : 'Organizar Comida por Día'}
              </h2>
              <p className="text-xs text-emerald-100 mt-0.5">
                Asigna una receta al calendario semanal de tu mes
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1">
          {/* Week & Day & MealTime Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Week */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Semana del Mes
              </label>
              <select
                value={week}
                onChange={e => setWeek(Number(e.target.value) as WeekNumber)}
                className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              >
                <option value={1}>Semana 1</option>
                <option value={2}>Semana 2</option>
                <option value={3}>Semana 3</option>
                <option value={4}>Semana 4</option>
              </select>
            </div>

            {/* Day */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Día de la Semana
              </label>
              <select
                value={day}
                onChange={e => setDay(e.target.value as DayOfWeek)}
                className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 text-xs sm:text-sm font-bold text-emerald-800 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              >
                {DAYS_OF_WEEK.map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            {/* Meal Time */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Momento de la Comida
              </label>
              <select
                value={mealTime}
                onChange={e => setMealTime(e.target.value as MealTime)}
                className="w-full px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              >
                {MEAL_TIMES.map(m => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Servings for this specific meal */}
          <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-2xl p-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-emerald-700" />
              <div>
                <span className="font-bold text-xs sm:text-sm text-slate-900 block">
                  Comensales para este día:
                </span>
                <span className="text-[11px] text-slate-500">
                  (Los ingredientes se escalarán para esta porción)
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setServings(Math.max(1, servings - 1))}
                className="w-8 h-8 rounded-lg bg-white border border-emerald-200 text-emerald-800 font-extrabold hover:bg-emerald-100 flex items-center justify-center transition-colors shadow-2xs"
              >
                -
              </button>
              <span className="font-black text-base text-emerald-900 w-8 text-center">
                {servings}p
              </span>
              <button
                type="button"
                onClick={() => setServings(Math.min(30, servings + 1))}
                className="w-8 h-8 rounded-lg bg-white border border-emerald-200 text-emerald-800 font-extrabold hover:bg-emerald-100 flex items-center justify-center transition-colors shadow-2xs"
              >
                +
              </button>
            </div>
          </div>

          {/* Recipe Picker */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-700">
              Seleccionar Receta del Recetario:
            </label>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                placeholder="Filtrar recetas (arroz, paella, ensalada...)"
                className="w-full pl-9 pr-3 py-1.5 bg-slate-50 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
              {filteredRecipes.map(recipe => {
                const isSelected = recipe.id === selectedRecipeId;
                return (
                  <div
                    key={recipe.id}
                    onClick={() => handleSelectRecipe(recipe)}
                    className={`p-2.5 rounded-xl border cursor-pointer flex items-center gap-2.5 transition-all select-none ${
                      isSelected
                        ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-300'
                        : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <img
                      src={recipe.imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=120&q=80'}
                      alt={recipe.title}
                      className="w-11 h-11 rounded-lg object-cover shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <h4 className="font-bold text-xs text-slate-900 truncate">
                        {recipe.title}
                      </h4>
                      <p className="text-[10px] text-slate-500 truncate">
                        {recipe.category} • {recipe.prepTime}m • Base: {recipe.servings}p
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Optional notes */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Nota adicional (opcional)
            </label>
            <input
              type="text"
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Ej: Plato para llevar al trabajo, cena con invitados..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>

          {/* Submit */}
          <div className="pt-2 border-t border-slate-100 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs sm:text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-md shadow-emerald-200 transition-all flex items-center gap-1.5 active:scale-95"
            >
              <Check className="w-4 h-4 stroke-[3]" />
              <span>{editingMeal ? 'Guardar Cambios' : 'Asignar al Calendario'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
