import React, { useState } from 'react';
import { 
  Users, 
  Clock, 
  UtensilsCrossed, 
  Trash2, 
  BookOpen, 
  Plus, 
  CalendarDays, 
  ArrowRight, 
  Sun, 
  Moon, 
  Coffee, 
  Check, 
  Edit3, 
  SlidersHorizontal,
  Calendar,
  ListFilter,
  ChevronDown,
  Lock,
  LogIn
} from 'lucide-react';
import { Recipe, PlannedRecipe, PantryItem, ScheduledMeal, DayOfWeek, MealTime, WeekNumber } from '../types';
import { DAYS_OF_WEEK } from '../data/initialData';
import { ScheduleMealModal } from './ScheduleMealModal';
import { useAuth } from '../context/AuthContext';

interface PlannerViewProps {
  recipes: Recipe[];
  plannedRecipes: PlannedRecipe[];
  scheduledMeals: ScheduledMeal[];
  pantry: PantryItem[];
  onUpdateServings: (recipeId: string, servings: number) => void;
  onUpdateFrequency: (recipeId: string, frequency: number) => void;
  onRemovePlan: (recipeId: string) => void;
  onViewRecipe: (recipe: Recipe) => void;
  onCookRecipe: (recipe: Recipe, servings: number) => void;
  onAddScheduledMeal: (meal: Omit<ScheduledMeal, 'id'>, idToUpdate?: string) => void;
  onRemoveScheduledMeal: (id: string) => void;
  onUpdateScheduledServings: (id: string, servings: number) => void;
  onGoToRecipes: () => void;
  onGoToShopping: () => void;
  onOpenAuth?: () => void;
}

export const PlannerView: React.FC<PlannerViewProps> = ({
  recipes,
  plannedRecipes,
  scheduledMeals,
  pantry,
  onUpdateServings,
  onUpdateFrequency,
  onRemovePlan,
  onViewRecipe,
  onCookRecipe,
  onAddScheduledMeal,
  onRemoveScheduledMeal,
  onUpdateScheduledServings,
  onGoToRecipes,
  onGoToShopping,
  onOpenAuth,
}) => {
  const { user } = useAuth();

  // Navigation & View Mode
  const [selectedWeek, setSelectedWeek] = useState<WeekNumber | 'all'>(1);
  const [isWeekExpanded, setIsWeekExpanded] = useState(false);
  const [expandedDays, setExpandedDays] = useState<DayOfWeek[]>([]);
  const [viewMode, setViewMode] = useState<'calendar' | 'list'>('calendar');

  // Modal for scheduling
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [targetSlot, setTargetSlot] = useState<{
    week: WeekNumber;
    day: DayOfWeek;
    mealTime: MealTime;
    editingMeal?: ScheduledMeal | null;
  } | null>(null);

  // Filter scheduled meals according to selected week
  const filteredScheduled = selectedWeek === 'all'
    ? scheduledMeals
    : scheduledMeals.filter(m => m.week === selectedWeek);

  const handleSelectWeek = (week: WeekNumber | 'all') => {
    setIsWeekExpanded(selectedWeek !== week || !isWeekExpanded);
    setSelectedWeek(week);
    setExpandedDays([]);
  };

  const handleToggleDay = (day: DayOfWeek) => {
    setExpandedDays(current =>
      current.includes(day) ? current.filter(openDay => openDay !== day) : [...current, day]
    );
  };

  const totalMealsCount = scheduledMeals.length > 0
    ? scheduledMeals.length
    : plannedRecipes.reduce((sum, p) => sum + (p.frequency || 1), 0);

  const totalDinersCount = scheduledMeals.length > 0
    ? scheduledMeals.reduce((sum, m) => sum + m.servings, 0)
    : plannedRecipes.reduce((sum, p) => sum + p.servings * (p.frequency || 1), 0);

  const handleOpenAddForSlot = (day: DayOfWeek, mealTime: MealTime) => {
    if (!user) {
      if (onOpenAuth) onOpenAuth();
      return;
    }
    const activeWeek = selectedWeek === 'all' ? 1 : selectedWeek;
    setTargetSlot({
      week: activeWeek,
      day,
      mealTime,
      editingMeal: null,
    });
    setIsScheduleModalOpen(true);
  };

  const handleEditScheduledMeal = (meal: ScheduledMeal) => {
    if (!user) {
      if (onOpenAuth) onOpenAuth();
      return;
    }
    setTargetSlot({
      week: meal.week,
      day: meal.day,
      mealTime: meal.mealTime,
      editingMeal: meal,
    });
    setIsScheduleModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Guest Read-Only Mode Banner */}
      {!user && (
        <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-3xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-sm">
              <Lock className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-black uppercase tracking-wider text-amber-900 bg-amber-200/80 px-2.5 py-0.5 rounded-full">
                  Modo Ejemplo (Solo Lectura)
                </span>
              </div>
              <h3 className="font-extrabold text-slate-900 text-sm sm:text-base mt-1">
                Plan del Mes de Muestra Sin Permiso de Modificaciones
              </h3>
              <p className="text-xs text-amber-800 mt-0.5">
                Como usuario no registrado, estás viendo un ejemplo ilustrativo. Para planificar tus propias comidas, ajustar comensales y cocinar con descuento de stock, regístrate gratis con Google.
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
      <div className="bg-gradient-to-r from-emerald-700 via-teal-700 to-emerald-800 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 bg-emerald-600/60 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-3">
            <CalendarDays className="w-3.5 h-3.5 text-emerald-200" />
            <span>Plan del Mes por Días de la Semana</span>
          </div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight">
            Menú Mensual Organizado por Días
          </h1>
          <p className="text-emerald-100 text-xs sm:text-sm mt-2 leading-relaxed">
            Organiza tus almuerzos y cenas de Lunes a Domingo para cada semana del mes. GastroPlan calculará la compra combinando todas las raciones necesarias.
          </p>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-6">
            <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-3.5">
              <span className="text-emerald-200 text-xs font-semibold block">Comidas organizadas</span>
              <span className="text-2xl font-black">{totalMealsCount} platos</span>
            </div>
            <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-3.5">
              <span className="text-emerald-200 text-xs font-semibold block">Semana activa</span>
              <span className="text-2xl font-black">
                {selectedWeek === 'all' ? 'Mes Completo' : `Semana ${selectedWeek}`}
              </span>
            </div>
            <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-3.5 col-span-2 sm:col-span-1">
              <span className="text-emerald-200 text-xs font-semibold block">Total raciones a servir</span>
              <span className="text-2xl font-black text-amber-300">{totalDinersCount} pers.</span>
            </div>
          </div>
        </div>

        {/* Toolbar in Banner */}
        <div className="relative z-10 mt-6 pt-5 border-t border-emerald-600/40 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setTargetSlot({
                  week: selectedWeek === 'all' ? 1 : selectedWeek,
                  day: 'Lunes',
                  mealTime: 'Almuerzo',
                  editingMeal: null
                });
                setIsScheduleModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white text-emerald-950 font-bold text-xs sm:text-sm shadow-md transition-all active:scale-95"
            >
              <Plus className="w-4 h-4 text-emerald-700" />
              <span>+ Organizar Plato en un Día</span>
            </button>
            <button
              onClick={onGoToRecipes}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/20 hover:bg-white/30 text-white font-semibold text-xs backdrop-blur-xs transition-colors"
            >
              <BookOpen className="w-4 h-4" />
              <span>Ver Recetario</span>
            </button>
          </div>

          <button
            onClick={onGoToShopping}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-amber-950 font-extrabold text-xs sm:text-sm shadow-lg shadow-amber-500/20 active:scale-98 transition-all"
          >
            <span>Ver Lista de la Compra</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Week Selector Tabs & View Toggle Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-3 sm:p-4 flex flex-col md:flex-row items-center justify-between gap-4 shadow-2xs">
        {/* Week Selector Tabs */}
        <div className="flex items-center gap-1 sm:gap-2 overflow-x-auto no-scrollbar w-full md:w-auto">
          {([1, 2, 3, 4] as WeekNumber[]).map(wk => {
            const countInWeek = scheduledMeals.filter(m => m.week === wk).length;
            const isSelected = selectedWeek === wk;

            return (
              <button
                key={wk}
                onClick={() => handleSelectWeek(wk)}
                aria-expanded={selectedWeek === wk && isWeekExpanded}
                className={`flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap ${
                  isSelected
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <span>Semana {wk}</span>
                {countInWeek > 0 && (
                  <span
                    className={`text-[11px] px-1.5 py-0.2 rounded-full font-bold ${
                      isSelected ? 'bg-emerald-800 text-emerald-100' : 'bg-slate-200 text-slate-800'
                    }`}
                  >
                    {countInWeek}
                  </span>
                )}
              </button>
            );
          })}

          <button
            onClick={() => handleSelectWeek('all')}
            aria-expanded={selectedWeek === 'all' && isWeekExpanded}
            className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap ${
              selectedWeek === 'all'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            Todo el Mes ({scheduledMeals.length})
          </button>
        </div>

        {/* View mode toggle */}
        <div className="flex items-center bg-slate-100 p-1 rounded-xl self-end md:self-auto shrink-0">
          <button
            onClick={() => setViewMode('calendar')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              viewMode === 'calendar'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Calendar className="w-3.5 h-3.5 text-emerald-600" />
            <span>Por Días (Semanal)</span>
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              viewMode === 'list'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ListFilter className="w-3.5 h-3.5 text-emerald-600" />
            <span>Resumen General</span>
          </button>
        </div>
      </div>

      {/* MODE 1: DAY-OF-THE-WEEK CALENDAR VIEW */}
      <div id="week-schedule">
        {viewMode === 'calendar' && isWeekExpanded && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-extrabold text-slate-900 text-base sm:text-lg flex items-center gap-2">
              <span>
                {selectedWeek === 'all'
                  ? 'Planificación de Comidas por Días (Mes Completo)'
                  : `Planificación de Semana ${selectedWeek}: Lunes a Domingo`}
              </span>
            </h2>
            <span className="text-xs text-slate-500 hidden sm:inline">
              Haz clic en cualquier comida para ajustar personas o cocinar
            </span>
          </div>

          {/* 7 Days Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-7 gap-3 sm:gap-3.5">
            {DAYS_OF_WEEK.map(dayName => {
              const dayMeals = filteredScheduled.filter(m => m.day === dayName);
              const almuerzoMeal = dayMeals.find(m => m.mealTime === 'Almuerzo');
              const cenaMeal = dayMeals.find(m => m.mealTime === 'Cena');
              const extraMeals = dayMeals.filter(m => m.mealTime === 'Desayuno');
              const isDayExpanded = expandedDays.includes(dayName);
              const dayPanelId = `calendar-day-${DAYS_OF_WEEK.indexOf(dayName)}`;

              return (
                <div
                  key={dayName}
                  className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs flex flex-col overflow-hidden"
                >
                  {/* Day Header */}
                  <button
                    type="button"
                    onClick={() => handleToggleDay(dayName)}
                    aria-expanded={isDayExpanded}
                    className="w-full bg-slate-50 border-b border-slate-200/80 px-3.5 py-2.5 flex items-center justify-between text-left hover:bg-slate-100 transition-colors"
                  >
                    <span className="font-extrabold text-xs sm:text-sm text-slate-900">
                      {dayName}
                    </span>
                    <span className="flex items-center gap-2">
                      <span className="text-[10px] font-bold text-slate-600 bg-white border border-slate-200 px-2 py-0.5 rounded-full">
                        {dayMeals.length} {dayMeals.length === 1 ? 'comida' : 'comidas'}
                      </span>
                      <ChevronDown className={`w-4 h-4 text-slate-500 transition-transform ${isDayExpanded ? 'rotate-180' : ''}`} />
                    </span>
                  </button>

                  {/* Day Slots */}
                  {isDayExpanded && (
                  <div id={dayPanelId} className="p-3 space-y-3 flex-1 flex flex-col justify-between">
                    {/* Slot: Almuerzo */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                        <span className="flex items-center gap-1 text-amber-700">
                          <Sun className="w-3 h-3 text-amber-500" /> Almuerzo
                        </span>
                        {!almuerzoMeal && (
                          <button
                            onClick={() => handleOpenAddForSlot(dayName, 'Almuerzo')}
                            className="text-emerald-700 hover:text-emerald-800 text-[10px] font-bold hover:underline"
                          >
                            + Asignar
                          </button>
                        )}
                      </div>

                      {almuerzoMeal ? (
                        (() => {
                          const recipe = recipes.find(r => r.id === almuerzoMeal.recipeId);
                          if (!recipe) return null;
                          return (
                            <div className="bg-amber-50/50 border border-amber-200/70 rounded-xl p-2.5 space-y-2 hover:border-amber-300 transition-colors">
                              <div className="flex items-start gap-2">
                                <img
                                  src={recipe.imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=120&q=80'}
                                  alt={recipe.title}
                                  className="w-10 h-10 rounded-lg object-cover shrink-0 cursor-pointer"
                                  onClick={() => onViewRecipe(recipe)}
                                />
                                <div className="min-w-0 flex-1">
                                  <h4
                                    onClick={() => onViewRecipe(recipe)}
                                    className="font-bold text-xs text-slate-900 hover:text-emerald-700 cursor-pointer truncate"
                                  >
                                    {recipe.title}
                                  </h4>
                                  <span className="text-[10px] text-slate-500 block">
                                    {recipe.prepTime} min
                                  </span>
                                </div>
                              </div>

                              {/* Servings stepper */}
                              <div className="bg-white rounded-lg p-1.5 border border-amber-200/50 flex items-center justify-between text-xs">
                                <span className="text-[11px] text-slate-600 font-semibold">Comensales:</span>
                                <div className="flex items-center gap-1.5">
                                  <button
                                    onClick={() => onUpdateScheduledServings(almuerzoMeal.id, Math.max(1, almuerzoMeal.servings - 1))}
                                    className="w-5 h-5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center"
                                  >
                                    -
                                  </button>
                                  <span className="font-extrabold text-xs text-slate-900 w-5 text-center">
                                    {almuerzoMeal.servings}
                                  </span>
                                  <button
                                    onClick={() => onUpdateScheduledServings(almuerzoMeal.id, Math.min(30, almuerzoMeal.servings + 1))}
                                    className="w-5 h-5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center"
                                  >
                                    +
                                  </button>
                                </div>
                              </div>

                              {/* Action buttons */}
                              <div className="flex items-center justify-between pt-1">
                                <button
                                  onClick={() => onCookRecipe(recipe, almuerzoMeal.servings)}
                                  className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-900 bg-amber-200 hover:bg-amber-300 px-2 py-1 rounded-lg transition-colors"
                                >
                                  <UtensilsCrossed className="w-3 h-3 text-amber-800" />
                                  <span>Cocinar</span>
                                </button>

                                <div className="flex items-center gap-1">
                                  <button
                                    onClick={() => handleEditScheduledMeal(almuerzoMeal)}
                                    className="text-slate-400 hover:text-slate-700 p-1"
                                    title="Editar comensales o día"
                                  >
                                    <Edit3 className="w-3 h-3" />
                                  </button>
                                  <button
                                    onClick={() => onRemoveScheduledMeal(almuerzoMeal.id)}
                                    className="text-slate-300 hover:text-rose-600 p-1"
                                    title="Quitar plato"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })()
                      ) : (
                        <button
                          onClick={() => handleOpenAddForSlot(dayName, 'Almuerzo')}
                          className="w-full py-3.5 border border-dashed border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/40 rounded-xl text-center text-xs font-semibold text-slate-400 hover:text-emerald-700 transition-all flex flex-col items-center justify-center gap-1"
                        >
                          <Plus className="w-3.5 h-3.5 text-slate-400" />
                          <span>+ Añadir Almuerzo</span>
                        </button>
                      )}
                    </div>

                    {/* Slot: Cena */}
                    <div className="space-y-1.5 pt-2 border-t border-slate-100">
                      <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                        <span className="flex items-center gap-1 text-indigo-700">
                          <Moon className="w-3 h-3 text-indigo-500" /> Cena
                        </span>
                        {!cenaMeal && (
                          <button
                            onClick={() => handleOpenAddForSlot(dayName, 'Cena')}
                            className="text-emerald-700 hover:text-emerald-800 text-[10px] font-bold hover:underline"
                          >
                            + Asignar
                          </button>
                        )}
                      </div>

                      {cenaMeal ? (
                        (() => {
                          const recipe = recipes.find(r => r.id === cenaMeal.recipeId);
                          if (!recipe) return null;
                          return (
                            <div className="bg-indigo-50/50 border border-indigo-200/70 rounded-xl p-2.5 space-y-2 hover:border-indigo-300 transition-colors">
                              <div className="flex items-start gap-2">
                                <img
                                  src={recipe.imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=120&q=80'}
                                  alt={recipe.title}
                                  className="w-10 h-10 rounded-lg object-cover shrink-0 cursor-pointer"
                                  onClick={() => onViewRecipe(recipe)}
                                />
                                <div className="min-w-0 flex-1">
                                  <h4
                                    onClick={() => onViewRecipe(recipe)}
                                    className="font-bold text-xs text-slate-900 hover:text-emerald-700 cursor-pointer truncate"
                                  >
                                    {recipe.title}
                                  </h4>
                                  <span className="text-[10px] text-slate-500 block">
                                    {recipe.prepTime} min
                                  </span>
                                </div>
                              </div>

                              {/* Servings stepper */}
                              <div className="bg-white rounded-lg p-1.5 border border-indigo-200/50 flex items-center justify-between text-xs">
                                <span className="text-[11px] text-slate-600 font-semibold">Comensales:</span>
                                <div className="flex items-center gap-1.5">
                                  <button
                                    onClick={() => onUpdateScheduledServings(cenaMeal.id, Math.max(1, cenaMeal.servings - 1))}
                                    className="w-5 h-5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center"
                                  >
                                    -
                                  </button>
                                  <span className="font-extrabold text-xs text-slate-900 w-5 text-center">
                                    {cenaMeal.servings}
                                  </span>
                                  <button
                                    onClick={() => onUpdateScheduledServings(cenaMeal.id, Math.min(30, cenaMeal.servings + 1))}
                                    className="w-5 h-5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center"
                                  >
                                    +
                                  </button>
                                </div>
                              </div>

                              {/* Action buttons */}
                              <div className="flex items-center justify-between pt-1">
                                <button
                                  onClick={() => onCookRecipe(recipe, cenaMeal.servings)}
                                  className="inline-flex items-center gap-1 text-[10px] font-bold text-indigo-950 bg-indigo-200 hover:bg-indigo-300 px-2 py-1 rounded-lg transition-colors"
                                >
                                  <UtensilsCrossed className="w-3 h-3 text-indigo-800" />
                                  <span>Cocinar</span>
                                </button>

                                <div className="flex items-center gap-1">
                                  <button
                                    onClick={() => handleEditScheduledMeal(cenaMeal)}
                                    className="text-slate-400 hover:text-slate-700 p-1"
                                    title="Editar comensales o día"
                                  >
                                    <Edit3 className="w-3 h-3" />
                                  </button>
                                  <button
                                    onClick={() => onRemoveScheduledMeal(cenaMeal.id)}
                                    className="text-slate-300 hover:text-rose-600 p-1"
                                    title="Quitar plato"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })()
                      ) : (
                        <button
                          onClick={() => handleOpenAddForSlot(dayName, 'Cena')}
                          className="w-full py-3.5 border border-dashed border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/40 rounded-xl text-center text-xs font-semibold text-slate-400 hover:text-indigo-700 transition-all flex flex-col items-center justify-center gap-1"
                        >
                          <Plus className="w-3.5 h-3.5 text-slate-400" />
                          <span>+ Añadir Cena</span>
                        </button>
                      )}
                    </div>

                    {/* Extras / Desayunos if any */}
                    {extraMeals.length > 0 && (
                      <div className="space-y-1.5 pt-2 border-t border-slate-100">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                          Desayuno / Extra
                        </span>
                        {extraMeals.map(ex => {
                          const recipe = recipes.find(r => r.id === ex.recipeId);
                          if (!recipe) return null;
                          return (
                            <div key={ex.id} className="bg-slate-50 p-2 rounded-xl text-xs flex items-center justify-between">
                              <span className="font-bold truncate text-slate-800">{recipe.title}</span>
                              <button onClick={() => onRemoveScheduledMeal(ex.id)} className="text-slate-400 hover:text-rose-600">
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
        )}
      </div>

      {/* MODE 2: MONTHLY LIST & FREQUENCY SUMMARY VIEW */}
      {viewMode === 'list' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-extrabold text-slate-900 text-lg">
              Resumen de Platos Planificados ({plannedRecipes.length} recetas)
            </h2>
            <span className="text-xs text-slate-500">
              Escala porciones base o ajusta frecuencias en el mes
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {plannedRecipes.map(plan => {
              const recipe = recipes.find(r => r.id === plan.recipeId);
              if (!recipe) return null;

              const scheduledForThisRecipe = scheduledMeals.filter(m => m.recipeId === recipe.id);

              return (
                <div
                  key={recipe.id}
                  className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-4 sm:p-5 flex flex-col justify-between gap-4"
                >
                  <div className="flex items-start gap-4">
                    <img
                      src={recipe.imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=400&q=80'}
                      alt={recipe.title}
                      className="w-20 h-20 rounded-2xl object-cover shrink-0 cursor-pointer shadow-xs hover:scale-105 transition-transform"
                      onClick={() => onViewRecipe(recipe)}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md">
                          {recipe.category}
                        </span>
                        <button
                          onClick={() => onRemovePlan(recipe.id)}
                          title="Quitar del plan"
                          className="text-slate-400 hover:text-rose-600 p-1"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <h3
                        onClick={() => onViewRecipe(recipe)}
                        className="font-bold text-slate-900 text-base hover:text-emerald-700 cursor-pointer mt-1 line-clamp-1"
                      >
                        {recipe.title}
                      </h3>

                      <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
                        <Clock className="w-3.5 h-3.5 text-amber-500" />
                        <span>{recipe.prepTime} min</span>
                        <span>•</span>
                        <span>Base: {recipe.servings}p</span>
                      </div>
                    </div>
                  </div>

                  {/* Scheduled slots pill */}
                  {scheduledForThisRecipe.length > 0 && (
                    <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-xl p-2.5 text-xs text-emerald-900 space-y-1">
                      <span className="font-bold block">Días asignados en el mes:</span>
                      <div className="flex flex-wrap gap-1.5">
                        {scheduledForThisRecipe.map(sch => (
                          <span
                            key={sch.id}
                            className="bg-white border border-emerald-300 text-emerald-800 px-2 py-0.5 rounded-md font-semibold text-[11px]"
                          >
                            Sem {sch.week} · {sch.day} ({sch.mealTime}) - {sch.servings}p
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Servings control */}
                  <div className="bg-slate-50 rounded-xl p-3 flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-700">Porciones promedio:</span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => onUpdateServings(recipe.id, Math.max(1, plan.servings - 1))}
                        className="w-7 h-7 rounded-lg bg-white border border-slate-200 text-slate-800 font-bold hover:bg-slate-100 flex items-center justify-center shadow-2xs"
                      >
                        -
                      </button>
                      <span className="font-bold text-sm text-slate-900 w-6 text-center">
                        {plan.servings}p
                      </span>
                      <button
                        onClick={() => onUpdateServings(recipe.id, Math.min(24, plan.servings + 1))}
                        className="w-7 h-7 rounded-lg bg-white border border-slate-200 text-slate-800 font-bold hover:bg-slate-100 flex items-center justify-center shadow-2xs"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-100">
                    <button
                      onClick={() => {
                        setTargetSlot({
                          week: 1,
                          day: 'Lunes',
                          mealTime: 'Almuerzo',
                          editingMeal: null
                        });
                        setIsScheduleModalOpen(true);
                      }}
                      className="text-xs font-bold text-emerald-700 hover:text-emerald-800"
                    >
                      + Asignar a un día
                    </button>

                    <button
                      onClick={() => onCookRecipe(recipe, plan.servings)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-amber-950 bg-amber-200 hover:bg-amber-300 transition-colors"
                    >
                      <UtensilsCrossed className="w-3.5 h-3.5 text-amber-800" />
                      <span>¡Cocinar ahora!</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Schedule Meal Modal */}
      <ScheduleMealModal
        isOpen={isScheduleModalOpen}
        onClose={() => {
          setIsScheduleModalOpen(false);
          setTargetSlot(null);
        }}
        recipes={recipes}
        initialWeek={targetSlot?.week || 1}
        initialDay={targetSlot?.day || 'Lunes'}
        initialMealTime={targetSlot?.mealTime || 'Almuerzo'}
        editingMeal={targetSlot?.editingMeal}
        onSaveMeal={onAddScheduledMeal}
      />
    </div>
  );
};
