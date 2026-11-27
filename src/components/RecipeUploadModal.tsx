import React, { useEffect, useState } from 'react';
import { X, Plus, Trash2, Sparkles, Image, Check, AlertCircle, LogIn, ChefHat } from 'lucide-react';
import { Recipe, RecipeIngredient, PantryCategory, MeasurementUnit } from '../types';
import { PANTRY_CATEGORIES } from '../data/initialData';
import { useAuth } from '../context/AuthContext';

interface RecipeUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveRecipe: (recipe: Recipe) => void;
  initialRecipe?: Recipe | null;
}

const PRESET_IMAGES = [
  { label: 'Guiso / Arroz', url: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80' },
  { label: 'Pasta / Italiano', url: 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=800&q=80' },
  { label: 'Carne / Parrilla', url: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80' },
  { label: 'Pescado / Saludable', url: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=800&q=80' },
  { label: 'Ensalada fresca', url: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=80' },
  { label: 'Sopa / Crema', url: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&w=800&q=80' }
];

const DEFAULT_INGREDIENTS: Omit<RecipeIngredient, 'id'>[] = [
  { name: '', quantity: 200, unit: 'gr', category: 'Despensa y Granos' },
  { name: '', quantity: 1, unit: 'unidades', category: 'Verduras y Frutas' },
  { name: '', quantity: 2, unit: 'cucharadas', category: 'Aceites y Condimentos' }
];

const DEFAULT_INSTRUCTIONS = [
  'Preparar y lavar los ingredientes.',
  'Cocinar a fuego medio removiendo periódicamente hasta que esté en su punto.'
];

export const RecipeUploadModal: React.FC<RecipeUploadModalProps> = ({
  isOpen,
  onClose,
  onSaveRecipe,
  initialRecipe,
}) => {
  const { user, signInWithGoogle } = useAuth();

  const [mode, setMode] = useState<'form' | 'magic'>('form');
  const [magicText, setMagicText] = useState('');

  // Form states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [servings, setServings] = useState<number>(4);
  const [prepTime, setPrepTime] = useState<number>(30);
  const [category, setCategory] = useState<Recipe['category']>('Almuerzo');
  const [difficulty, setDifficulty] = useState<Recipe['difficulty']>('Fácil');
  const [imageUrl, setImageUrl] = useState('');
  const [tagsInput, setTagsInput] = useState('Casero, Saludable');

  const [ingredients, setIngredients] = useState<Omit<RecipeIngredient, 'id'>[]>(
    DEFAULT_INGREDIENTS.map(ingredient => ({ ...ingredient }))
  );
  const [instructions, setInstructions] = useState<string[]>([...DEFAULT_INSTRUCTIONS]);

  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    setMode('form');
    setMagicText('');
    setTitle(initialRecipe?.title || '');
    setDescription(initialRecipe?.description || '');
    setServings(initialRecipe?.servings ?? 4);
    setPrepTime(initialRecipe?.prepTime ?? 30);
    setCategory(initialRecipe?.category || 'Almuerzo');
    setDifficulty(initialRecipe?.difficulty || 'Fácil');
    setImageUrl(initialRecipe?.imageUrl || '');
    setTagsInput(initialRecipe ? initialRecipe.tags.join(', ') : 'Casero, Saludable');
    setIngredients(
      initialRecipe
        ? initialRecipe.ingredients.map(({ id: _id, ...ingredient }) => ingredient)
        : DEFAULT_INGREDIENTS.map(ingredient => ({ ...ingredient }))
    );
    setInstructions(initialRecipe ? [...initialRecipe.instructions] : [...DEFAULT_INSTRUCTIONS]);
    setError(null);
  }, [isOpen, initialRecipe]);

  if (!isOpen) return null;

  const handleAddIngredient = () => {
    setIngredients(prev => [
      ...prev,
      { name: '', quantity: 100, unit: 'gr', category: 'Despensa y Granos' }
    ]);
  };

  const handleRemoveIngredient = (index: number) => {
    if (ingredients.length <= 1) return;
    setIngredients(prev => prev.filter((_, i) => i !== index));
  };

  const handleIngredientChange = (index: number, field: keyof Omit<RecipeIngredient, 'id'>, value: any) => {
    setIngredients(prev => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: value };
      return copy;
    });
  };

  const handleAddStep = () => {
    setInstructions(prev => [...prev, '']);
  };

  const handleRemoveStep = (index: number) => {
    if (instructions.length <= 1) return;
    setInstructions(prev => prev.filter((_, i) => i !== index));
  };

  const handleStepChange = (index: number, val: string) => {
    setInstructions(prev => {
      const copy = [...prev];
      copy[index] = val;
      return copy;
    });
  };

  // Magic text parser
  const handleParseMagicText = () => {
    if (!magicText.trim()) return;

    // Simple heuristic parser for recipe texts
    const lines = magicText.split('\n').map(l => l.trim()).filter(Boolean);
    if (lines.length === 0) return;

    // First line usually title
    if (!title) setTitle(lines[0].replace(/^#+\s*/, ''));

    const parsedIngs: Omit<RecipeIngredient, 'id'>[] = [];
    const parsedSteps: string[] = [];

    let isParsingInstructions = false;

    for (let i = 1; i < lines.length; i++) {
      const line = lines[i];
      const lower = line.toLowerCase();

      if (lower.includes('preparación') || lower.includes('instrucciones') || lower.includes('elaboración') || lower.includes('pasos')) {
        isParsingInstructions = true;
        continue;
      }
      if (lower.includes('ingredientes')) {
        isParsingInstructions = false;
        continue;
      }

      if (isParsingInstructions) {
        parsedSteps.push(line.replace(/^\d+[\.\)]\s*/, ''));
      } else {
        // Try to match quantity, unit, name: e.g. "300g arroz", "2 cebollas", "1 cucharada de aceite"
        const match = line.match(/^[-*•]?\s*(\d+(?:[.,]\d+)?)\s*(g|kg|ml|l|litros?|gramos?|unidades?|dientes?|cucharadas?|latas?)?\s*(?:de\s+)?(.*)$/i);
        if (match) {
          const qty = parseFloat(match[1].replace(',', '.'));
          let rawUnit = (match[2] || 'unidades').toLowerCase();
          if (rawUnit.startsWith('gram') || rawUnit === 'g' || rawUnit === 'gr') rawUnit = 'gr';
          if (rawUnit.startsWith('kilo')) rawUnit = 'kg';
          if (rawUnit.startsWith('litro')) rawUnit = 'L';
          if (rawUnit.startsWith('cuchara')) rawUnit = 'cucharadas';
          if (rawUnit.startsWith('diente')) rawUnit = 'dientes';

          const ingName = match[3]?.trim() || line;
          parsedIngs.push({
            name: ingName,
            quantity: qty,
            unit: rawUnit as MeasurementUnit,
            category: 'Despensa y Granos'
          });
        } else if (line.length > 2) {
          parsedIngs.push({
            name: line.replace(/^[-*•]\s*/, ''),
            quantity: 1,
            unit: 'unidades',
            category: 'Otros'
          });
        }
      }
    }

    if (parsedIngs.length > 0) setIngredients(parsedIngs);
    if (parsedSteps.length > 0) setInstructions(parsedSteps);
    setMode('form');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Por favor indica un título para la receta.');
      return;
    }

    const validIngredients = ingredients
      .filter(i => i.name.trim().length > 0)
      .map((ing, idx) => ({
        ...ing,
        id: `custom-ing-${Date.now()}-${idx}`,
        quantity: Math.max(0.1, Number(ing.quantity))
      }));

    if (validIngredients.length === 0) {
      setError('Añade al menos un ingrediente con nombre.');
      return;
    }

    const validInstructions = instructions.filter(s => s.trim().length > 0);

    const newRecipe: Recipe = {
      id: initialRecipe?.id || `recipe-${Date.now()}`,
      title: title.trim(),
      description: description.trim() || `Receta casera de ${title.trim()} para ${servings} comensales.`,
      servings: Math.max(1, servings),
      prepTime: Math.max(5, prepTime),
      category,
      difficulty,
      ingredients: validIngredients,
      instructions: validInstructions.length > 0 ? validInstructions : ['Preparar y cocinar al gusto.'],
      imageUrl: imageUrl.trim() || PRESET_IMAGES[0].url,
      tags: tagsInput.split(',').map(t => t.trim()).filter(Boolean),
      isCustom: true,
      authorId: initialRecipe?.authorId || user?.uid || 'comunidad',
      authorName: initialRecipe?.authorName || user?.displayName || user?.email?.split('@')[0] || 'Cocinero de la Comunidad',
      createdAt: initialRecipe?.createdAt || new Date().toISOString()
    };

    onSaveRecipe(newRecipe);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs animate-fadeIn overflow-y-auto">
      <div className="bg-white w-full max-w-3xl rounded-3xl shadow-2xl overflow-hidden border border-slate-100 my-6 max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-emerald-50 to-teal-50">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 flex items-center gap-2">
              <span>{initialRecipe ? 'Editar Receta' : 'Subir y Crear Nueva Receta'}</span>
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Especifica los ingredientes y las porciones exactas para tu plan
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white hover:bg-slate-100 text-slate-600 flex items-center justify-center shadow-xs transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode switch */}
        <div className="px-5 pt-3 bg-slate-50 flex gap-2 border-b border-slate-200">
          <button
            type="button"
            onClick={() => setMode('form')}
            className={`px-4 py-2 font-bold text-xs rounded-t-xl transition-colors ${
              mode === 'form'
                ? 'bg-white text-emerald-800 border-t-2 border-emerald-600 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Formulario Detallado
          </button>
          <button
            type="button"
            onClick={() => setMode('magic')}
            className={`px-4 py-2 font-bold text-xs rounded-t-xl transition-colors flex items-center gap-1.5 ${
              mode === 'magic'
                ? 'bg-white text-emerald-800 border-t-2 border-emerald-600 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>Pegar Texto Rápido</span>
          </button>
        </div>

        {/* Content */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-6 flex-1">
          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {mode === 'magic' ? (
            <div className="space-y-4">
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-xs text-amber-900 leading-relaxed">
                <span className="font-bold">💡 Consejo:</span> Pega la receta tal como la tengas (por ejemplo, copiada de internet o de un mensaje). El asistente extraerá el título, ingredientes con cantidades y pasos automáticamente.
              </div>
              <textarea
                value={magicText}
                onChange={e => setMagicText(e.target.value)}
                placeholder="Pega aquí la receta completa...&#10;&#10;Ejemplo:&#10;Lentejas con verduras&#10;Ingredientes:&#10;300g lentejas pardinas&#10;2 zanahorias&#10;1 cebolla&#10;2 dientes de ajo&#10;30ml aceite de oliva&#10;&#10;Preparación:&#10;1. Picar la verdura finamente...&#10;2. Cocinar a fuego lento..."
                rows={12}
                className="w-full text-sm p-4 rounded-2xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:outline-none font-mono"
              />
              <button
                type="button"
                onClick={handleParseMagicText}
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-sm flex items-center justify-center gap-2 shadow-md shadow-emerald-200"
              >
                <Sparkles className="w-4 h-4" />
                <span>Parsear e insertar en el formulario</span>
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* General details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Título de la Receta *
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    placeholder="Ej: Salteado de Ternera con Verduras y Soja"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Porciones Base (Comensales) *
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={1}
                      max={30}
                      required
                      value={servings}
                      onChange={e => setServings(parseInt(e.target.value) || 1)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none font-bold"
                    />
                    <span className="text-xs text-slate-500 font-semibold whitespace-nowrap">
                      personas
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-600 mt-1 block">
                    (Se escalará automáticamente en el plan si comes con más o menos personas)
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Tiempo de Preparación (min)
                  </label>
                  <input
                    type="number"
                    min={5}
                    max={480}
                    value={prepTime}
                    onChange={e => setPrepTime(parseInt(e.target.value) || 30)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Categoría de Comida
                  </label>
                  <select
                    value={category}
                    onChange={e => setCategory(e.target.value as any)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-white"
                  >
                    <option value="Almuerzo">Almuerzo</option>
                    <option value="Cena">Cena</option>
                    <option value="Plato único">Plato único</option>
                    <option value="Desayuno">Desayuno</option>
                    <option value="Postre">Postre</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Dificultad
                  </label>
                  <select
                    value={difficulty}
                    onChange={e => setDifficulty(e.target.value as any)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-white"
                  >
                    <option value="Fácil">Fácil</option>
                    <option value="Media">Media</option>
                    <option value="Avanzada">Avanzada</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Descripción breve
                  </label>
                  <input
                    type="text"
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    placeholder="Ej: Plato sabroso y nutritivo, perfecto para preparar en lotes."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Preset image selector */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2 flex items-center justify-between">
                  <span>Foto de la Receta (URL o Elegir Preset)</span>
                  <span className="text-[11px] text-slate-600 font-normal">Opcional</span>
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mb-2">
                  {PRESET_IMAGES.map((img, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setImageUrl(img.url)}
                      className={`relative h-14 rounded-xl overflow-hidden border-2 transition-all ${
                        imageUrl === img.url ? 'border-emerald-600 ring-2 ring-emerald-300' : 'border-slate-200 opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img src={img.url} alt={img.label} className="w-full h-full object-cover" />
                      <span className="absolute inset-x-0 bottom-0 text-[9px] bg-black/60 text-white font-medium text-center truncate px-1">
                        {img.label}
                      </span>
                    </button>
                  ))}
                </div>
                <input
                  type="url"
                  value={imageUrl}
                  onChange={e => setImageUrl(e.target.value)}
                  placeholder="O pega una URL de imagen personalizada (https://...)"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none text-slate-600"
                />
              </div>

              {/* Dynamic Ingredients Section */}
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-1.5">
                      <span>Ingredientes y Cantidades</span>
                      <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                        {ingredients.length}
                      </span>
                    </h3>
                    <p className="text-[11px] text-slate-600">
                      Cantidades especificadas para {servings} porciones
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddIngredient}
                    className="inline-flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Añadir Ingrediente</span>
                  </button>
                </div>

                <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                  {ingredients.map((ing, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-12 gap-2 items-center bg-slate-50 p-2.5 rounded-xl border border-slate-200/80"
                    >
                      {/* Ingredient Name */}
                      <div className="col-span-12 sm:col-span-5">
                        <input
                          type="text"
                          required
                          value={ing.name}
                          onChange={e => handleIngredientChange(idx, 'name', e.target.value)}
                          placeholder="Nombre (ej: Cebolla, Arroz, Pollo...)"
                          className="w-full px-3 py-1.5 bg-white rounded-lg border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                        />
                      </div>

                      {/* Quantity */}
                      <div className="col-span-4 sm:col-span-2">
                        <input
                          type="number"
                          step="any"
                          min={0.01}
                          required
                          value={ing.quantity}
                          onChange={e => handleIngredientChange(idx, 'quantity', parseFloat(e.target.value) || 0)}
                          placeholder="Cant."
                          className="w-full px-2 py-1.5 bg-white rounded-lg border border-slate-200 text-xs text-center font-bold focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                        />
                      </div>

                      {/* Unit */}
                      <div className="col-span-4 sm:col-span-2">
                        <select
                          value={ing.unit}
                          onChange={e => handleIngredientChange(idx, 'unit', e.target.value)}
                          className="w-full px-2 py-1.5 bg-white rounded-lg border border-slate-200 text-xs font-semibold focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                        >
                          <option value="gr">gr</option>
                          <option value="kg">kg</option>
                          <option value="ml">ml</option>
                          <option value="L">L</option>
                          <option value="unidades">unidades</option>
                          <option value="dientes">dientes</option>
                          <option value="cucharadas">cucharadas</option>
                          <option value="cucharaditas">cucharaditas</option>
                          <option value="latas">latas</option>
                          <option value="paquetes">paquetes</option>
                          <option value="pizca">pizca</option>
                        </select>
                      </div>

                      {/* Category */}
                      <div className="col-span-3 sm:col-span-2">
                        <select
                          value={ing.category}
                          onChange={e => handleIngredientChange(idx, 'category', e.target.value)}
                          className="w-full px-1.5 py-1.5 bg-white rounded-lg border border-slate-200 text-[11px] font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none truncate"
                        >
                          {PANTRY_CATEGORIES.map(cat => (
                            <option key={cat.name} value={cat.name}>{cat.name}</option>
                          ))}
                        </select>
                      </div>

                      {/* Remove Button */}
                      <div className="col-span-1 text-right">
                        <button
                          type="button"
                          onClick={() => handleRemoveIngredient(idx)}
                          disabled={ingredients.length <= 1}
                          className="text-slate-400 hover:text-rose-600 disabled:opacity-30 p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Instructions steps */}
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <h3 className="font-extrabold text-slate-900 text-sm">
                    Pasos de Preparación
                  </h3>
                  <button
                    type="button"
                    onClick={handleAddStep}
                    className="inline-flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Añadir Paso</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {instructions.map((step, idx) => (
                    <div key={idx} className="flex items-start gap-2">
                      <span className="font-black text-emerald-600 text-sm pt-2 w-5">
                        {idx + 1}.
                      </span>
                      <textarea
                        rows={2}
                        value={step}
                        onChange={e => handleStepChange(idx, e.target.value)}
                        placeholder={`Describe el paso ${idx + 1}...`}
                        className="flex-1 p-2 bg-slate-50 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveStep(idx)}
                        disabled={instructions.length <= 1}
                        className="text-slate-400 hover:text-rose-600 p-2 disabled:opacity-30"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Community attribution banner */}
              <div className="p-3 rounded-xl border text-xs flex flex-wrap items-center justify-between gap-2 bg-emerald-50/70 border-emerald-200 text-emerald-900">
                <div className="flex items-center gap-2">
                  <ChefHat className="w-4 h-4 text-emerald-600" />
                  <span>
                    {user ? (
                      <>Publicarás esta receta como <strong>{user.displayName || user.email}</strong> en el catálogo compartido.</>
                    ) : (
                      <>La receta se añadirá al catálogo público compartido visible para todos los usuarios.</>
                    )}
                  </span>
                </div>
                {!user && (
                  <button
                    type="button"
                    onClick={() => signInWithGoogle()}
                    className="font-bold text-emerald-700 hover:text-emerald-900 underline text-xs"
                  >
                    Iniciar sesión con Google
                  </button>
                )}
              </div>

              {/* Submit Buttons */}
              <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 shadow-md shadow-emerald-200 active:scale-98 transition-all flex items-center gap-2"
                >
                  <Check className="w-4 h-4 stroke-[3]" />
                  <span>{initialRecipe ? 'Guardar Cambios' : 'Guardar Receta'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
