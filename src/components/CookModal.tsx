import React, { useState } from 'react';
import { X, UtensilsCrossed, AlertTriangle, Check, ArrowRight, Package } from 'lucide-react';
import { Recipe, PantryItem } from '../types';
import { findPantryMatch, formatUnit } from '../utils/calculator';
import confetti from 'canvas-confetti';

interface CookModalProps {
  recipe: Recipe | null;
  initialServings: number;
  pantry: PantryItem[];
  isOpen: boolean;
  onClose: () => void;
  onConfirmCook: (recipe: Recipe, servings: number) => void;
}

export const CookModal: React.FC<CookModalProps> = ({
  recipe,
  initialServings,
  pantry,
  isOpen,
  onClose,
  onConfirmCook,
}) => {
  if (!isOpen || !recipe) return null;

  const [cookedServings, setCookedServings] = useState<number>(initialServings);

  const ratio = cookedServings / Math.max(1, recipe.servings);

  const deductions = recipe.ingredients.map(ing => {
    const required = Number((ing.quantity * ratio).toFixed(1));
    const match = findPantryMatch(ing.name, pantry);
    const currentStock = match ? match.currentStock : 0;
    const remainingStock = Math.max(0, Number((currentStock - required).toFixed(1)));
    const willDeplete = currentStock > 0 && remainingStock === 0;
    const alreadyDepleted = currentStock === 0;

    return {
      name: ing.name,
      required,
      unit: formatUnit(ing.unit),
      currentStock,
      remainingStock,
      willDeplete,
      alreadyDepleted,
      pantryFound: !!match
    };
  });

  const handleConfirm = () => {
    // Fire festive celebration
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch {
      // safe fallback
    }

    onConfirmCook(recipe, cookedServings);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs animate-fadeIn overflow-y-auto">
      <div className="bg-white w-full max-w-xl rounded-3xl shadow-2xl overflow-hidden border border-slate-100 my-8 flex flex-col">
        {/* Header */}
        <div className="p-5 bg-gradient-to-r from-amber-500 to-orange-500 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-xs flex items-center justify-center text-white">
              <UtensilsCrossed className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-black leading-tight">
                ¡Registrar Comida Cocinada!
              </h2>
              <p className="text-xs text-amber-100 mt-0.5">
                Descontará automáticamente los ingredientes usados del stock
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

        {/* Recipe info and servings adjustment */}
        <div className="p-5 border-b border-slate-100 bg-slate-50 flex items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
              Receta preparada
            </span>
            <h3 className="font-extrabold text-slate-900 text-base">
              {recipe.title}
            </h3>
          </div>

          <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-xl border border-slate-200">
            <span className="text-xs font-semibold text-slate-600">Porciones:</span>
            <button
              onClick={() => setCookedServings(Math.max(1, cookedServings - 1))}
              className="w-6 h-6 rounded-md bg-slate-100 hover:bg-slate-200 font-bold text-xs flex items-center justify-center text-slate-800"
            >
              -
            </button>
            <span className="font-extrabold text-sm text-slate-900 w-5 text-center">
              {cookedServings}
            </span>
            <button
              onClick={() => setCookedServings(Math.min(30, cookedServings + 1))}
              className="w-6 h-6 rounded-md bg-slate-100 hover:bg-slate-200 font-bold text-xs flex items-center justify-center text-slate-800"
            >
              +
            </button>
          </div>
        </div>

        {/* Deduction breakdown */}
        <div className="p-5 space-y-3 flex-1 overflow-y-auto max-h-72">
          <div className="flex items-center justify-between text-xs font-bold text-slate-600 px-1">
            <span>Ingrediente a descontar</span>
            <span>Stock: Antes → Después</span>
          </div>

          <div className="space-y-1.5">
            {deductions.map((item, idx) => (
              <div
                key={idx}
                className={`p-3 rounded-xl border text-xs flex items-center justify-between gap-3 ${
                  item.willDeplete
                    ? 'bg-rose-50/70 border-rose-200 text-rose-900'
                    : item.alreadyDepleted
                    ? 'bg-amber-50/60 border-amber-200 text-amber-900'
                    : 'bg-white border-slate-200/80 text-slate-800'
                }`}
              >
                <div>
                  <div className="font-bold flex items-center gap-1.5">
                    <span>{item.name}</span>
                    <span className="font-semibold text-slate-500">
                      (-{item.required} {item.unit})
                    </span>
                  </div>
                  {item.willDeplete && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-600 mt-0.5">
                      <AlertTriangle className="w-3 h-3" /> ¡Se agotará en despensa!
                    </span>
                  )}
                  {item.alreadyDepleted && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-700 mt-0.5">
                      <Package className="w-3 h-3" /> Estaba ya en 0 stock
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 font-mono font-bold text-right shrink-0">
                  <span className="text-slate-500">{item.currentStock}</span>
                  <ArrowRight className="w-3 h-3 text-slate-400" />
                  <span className={item.remainingStock === 0 ? 'text-rose-600 font-extrabold' : 'text-emerald-700 font-extrabold'}>
                    {item.remainingStock} {item.unit}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-200 transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={handleConfirm}
            className="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-amber-600 hover:bg-amber-700 shadow-md shadow-amber-200 transition-all flex items-center gap-2 active:scale-98"
          >
            <Check className="w-4 h-4 stroke-[3]" />
            <span>Confirmar y Descontar Stock</span>
          </button>
        </div>
      </div>
    </div>
  );
};
