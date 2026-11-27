import React, { useState } from 'react';
import { 
  Package, 
  Plus, 
  Search, 
  AlertTriangle, 
  CheckCircle2, 
  Trash2, 
  ShoppingCart, 
  Filter, 
  PackageX,
  SlidersHorizontal,
  Edit2,
  Check,
  Download,
  Lock,
  LogIn
} from 'lucide-react';
import { PantryItem, PantryCategory, MeasurementUnit } from '../types';
import { PANTRY_CATEGORIES } from '../data/initialData';
import { formatUnit } from '../utils/calculator';
import { useAuth } from '../context/AuthContext';

interface PantryViewProps {
  pantry: PantryItem[];
  onUpdatePantryItemStock: (id: string, newStock: number) => void;
  onUpdatePantryThreshold: (id: string, newThreshold: number) => void;
  onAddPantryItem: (item: Omit<PantryItem, 'id' | 'lastUpdated'>) => void;
  onDeletePantryItem: (id: string) => void;
  onAddItemToShopping: (name: string, quantity: number, unit: string, category: PantryCategory) => void;
  onDownloadPDF?: () => void;
  onOpenAuth?: () => void;
}

export const PantryView: React.FC<PantryViewProps> = ({
  pantry,
  onUpdatePantryItemStock,
  onUpdatePantryThreshold,
  onAddPantryItem,
  onDeletePantryItem,
  onAddItemToShopping,
  onDownloadPDF,
  onOpenAuth,
}) => {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'depleted' | 'low' | 'ok'>('all');
  const [showAddModal, setShowAddModal] = useState(false);

  // Unregistered user sees strictly 3 sample items
  const effectivePantry = !user ? pantry.slice(0, 3) : pantry;

  // New item modal form state
  const [newName, setNewName] = useState('');
  const [newStock, setNewStock] = useState<number>(500);
  const [newUnit, setNewUnit] = useState<string>('gr');
  const [newCategory, setNewCategory] = useState<PantryCategory>('Despensa y Granos');
  const [newThreshold, setNewThreshold] = useState<number>(200);

  // Filter items
  const filteredItems = effectivePantry.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCat = selectedCategory === 'all' || item.category === selectedCategory;

    let matchesStatus = true;
    if (statusFilter === 'depleted') matchesStatus = item.currentStock <= 0;
    else if (statusFilter === 'low') matchesStatus = item.currentStock > 0 && item.currentStock <= item.minAlertStock;
    else if (statusFilter === 'ok') matchesStatus = item.currentStock > item.minAlertStock;

    return matchesSearch && matchesCat && matchesStatus;
  });

  const depletedCount = effectivePantry.filter(i => i.currentStock <= 0).length;
  const lowCount = effectivePantry.filter(i => i.currentStock > 0 && i.currentStock <= i.minAlertStock).length;

  const handleCreateItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      if (onOpenAuth) onOpenAuth();
      return;
    }
    if (!newName.trim()) return;

    onAddPantryItem({
      name: newName.trim(),
      category: newCategory,
      currentStock: Math.max(0, newStock),
      unit: newUnit,
      minAlertStock: Math.max(0, newThreshold)
    });

    setNewName('');
    setShowAddModal(false);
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
                  Modo Muestra (3 Artículos)
                </span>
              </div>
              <h3 className="font-extrabold text-slate-900 text-sm sm:text-base mt-1">
                Solo 3 Artículos Visibles para Usuarios No Registrados
              </h3>
              <p className="text-xs text-amber-800 mt-0.5">
                Debes registrarte o iniciar sesión con Google para desbloquear tu despensa completa, añadir productos de tu casa, recibir alertas automáticas y sincronizar tus datos en la nube.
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
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <span className="text-xs font-bold uppercase tracking-wider text-teal-700 bg-teal-50 px-2.5 py-0.5 rounded-full border border-teal-200">
                Inventario Doméstico
              </span>
              <span className="text-xs text-slate-400">•</span>
              <span className="text-xs text-slate-500 font-medium">
                {!user ? '3 productos de muestra' : `${pantry.length} productos registrados`}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Mi Despensa y Stock
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Controla las existencias en casa. Cuando cocinas se descuentan automáticamente y te avisa cuando se agotan.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap self-start sm:self-auto">
            {onDownloadPDF && (
              <button
                type="button"
                onClick={onDownloadPDF}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm shadow-xs transition-all active:scale-95"
              >
                <Download className="w-4 h-4 text-teal-400" />
                <span>Descargar Stock PDF</span>
              </button>
            )}

            <button
              onClick={() => {
                if (!user && onOpenAuth) {
                  onOpenAuth();
                  return;
                }
                setShowAddModal(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm shadow-md shadow-emerald-200 transition-all active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>Nuevo Producto</span>
            </button>
          </div>
        </div>

        {/* Quick status summary cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-5 border-t border-slate-100">
          <button
            onClick={() => setStatusFilter('all')}
            className={`p-3 rounded-2xl border text-left transition-all ${
              statusFilter === 'all' ? 'bg-slate-900 text-white border-slate-900 shadow-xs' : 'bg-slate-50 border-slate-200/80 text-slate-800'
            }`}
          >
            <span className="text-[11px] font-semibold block opacity-80">Total Productos</span>
            <span className="text-xl font-black mt-0.5 block">{pantry.length}</span>
          </button>

          <button
            onClick={() => setStatusFilter('depleted')}
            className={`p-3 rounded-2xl border text-left transition-all ${
              statusFilter === 'depleted'
                ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
                : 'bg-rose-50 border-rose-200 text-rose-900'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold block">Agotados (0)</span>
              <PackageX className="w-4 h-4" />
            </div>
            <span className="text-xl font-black mt-0.5 block">{depletedCount}</span>
          </button>

          <button
            onClick={() => setStatusFilter('low')}
            className={`p-3 rounded-2xl border text-left transition-all ${
              statusFilter === 'low'
                ? 'bg-amber-500 text-white border-amber-500 shadow-xs'
                : 'bg-amber-50 border-amber-200 text-amber-900'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold block">Stock Bajo / Crítico</span>
              <AlertTriangle className="w-4 h-4" />
            </div>
            <span className="text-xl font-black mt-0.5 block">{lowCount}</span>
          </button>

          <button
            onClick={() => setStatusFilter('ok')}
            className={`p-3 rounded-2xl border text-left transition-all ${
              statusFilter === 'ok'
                ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                : 'bg-emerald-50 border-emerald-200 text-emerald-900'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold block">Stock Óptimo</span>
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <span className="text-xl font-black mt-0.5 block">
              {pantry.length - depletedCount - lowCount}
            </span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Buscar producto en la despensa (arroz, aceite, leche...)"
            className="w-full pl-10 pr-4 py-2.5 bg-white rounded-2xl border border-slate-200 text-xs sm:text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
          />
        </div>

        <select
          value={selectedCategory}
          onChange={e => setSelectedCategory(e.target.value)}
          className="bg-white px-3.5 py-2.5 rounded-2xl border border-slate-200 text-xs sm:text-sm font-semibold text-slate-700 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
        >
          <option value="all">Todas las categorías</option>
          {PANTRY_CATEGORIES.map(c => (
            <option key={c.name} value={c.name}>{c.name}</option>
          ))}
        </select>
      </div>

      {/* Pantry Items Grid */}
      {filteredItems.length === 0 ? (
        <div className="bg-white rounded-3xl border border-dashed border-slate-300 p-12 text-center max-w-md mx-auto space-y-3">
          <Package className="w-12 h-12 text-slate-300 mx-auto" />
          <p className="text-sm font-bold text-slate-700">No se encontraron productos</p>
          <p className="text-xs text-slate-500">Prueba ajustando los filtros de búsqueda o añade uno nuevo.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {filteredItems.map(item => {
            const isDepleted = item.currentStock <= 0;
            const isLow = !isDepleted && item.currentStock <= item.minAlertStock;

            return (
              <div
                key={item.id}
                className={`rounded-2xl border p-4 transition-all flex flex-col justify-between gap-3 ${
                  isDepleted
                    ? 'bg-rose-50/50 border-rose-200/90 shadow-2xs'
                    : isLow
                    ? 'bg-amber-50/50 border-amber-200/90 shadow-2xs'
                    : 'bg-white border-slate-200/80 shadow-2xs hover:shadow-xs'
                }`}
              >
                {/* Header with status badge */}
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 bg-white/80 px-2 py-0.5 rounded-md border border-slate-200/60">
                      {item.category}
                    </span>

                    {isDepleted ? (
                      <span className="text-[11px] font-black text-rose-700 bg-rose-100 px-2 py-0.5 rounded-full flex items-center gap-1">
                        <PackageX className="w-3 h-3 text-rose-600" /> ¡Agotado!
                      </span>
                    ) : isLow ? (
                      <span className="text-[11px] font-black text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3 text-amber-600" /> Stock bajo
                      </span>
                    ) : (
                      <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                        En stock
                      </span>
                    )}
                  </div>

                  <h3 className="font-bold text-slate-900 text-base mt-2 line-clamp-1">
                    {item.name}
                  </h3>
                </div>

                {/* Stock Controls Stepper */}
                <div className="bg-white/90 rounded-xl p-3 border border-slate-200/70 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-600">Me quedan:</span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => onUpdatePantryItemStock(item.id, Math.max(0, item.currentStock - 1))}
                        className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 font-bold text-sm flex items-center justify-center text-slate-700 active:scale-95"
                      >
                        -
                      </button>
                      <span className="font-extrabold text-base text-slate-900 min-w-12 text-center">
                        {item.currentStock} {formatUnit(item.unit)}
                      </span>
                      <button
                        onClick={() => onUpdatePantryItemStock(item.id, item.currentStock + 1)}
                        className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 font-bold text-sm flex items-center justify-center text-slate-700 active:scale-95"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* Threshold trigger */}
                  <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1.5 border-t border-slate-100">
                    <span>Umbral de alerta:</span>
                    <span className="font-bold text-slate-700">
                      {item.minAlertStock} {formatUnit(item.unit)}
                    </span>
                  </div>
                </div>

                {/* Quick actions */}
                <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-100/60">
                  <button
                    onClick={() => onAddItemToShopping(item.name, Math.max(1, item.minAlertStock || 1), formatUnit(item.unit), item.category)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:text-emerald-800 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1.5 rounded-lg transition-colors"
                  >
                    <ShoppingCart className="w-3.5 h-3.5" />
                    <span>Añadir a compra</span>
                  </button>

                  <button
                    onClick={() => onDeletePantryItem(item.id)}
                    className="text-slate-300 hover:text-rose-600 p-1 rounded-md"
                    title="Eliminar de despensa"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}

          {!user && (
            <div 
              onClick={onOpenAuth}
              className="group cursor-pointer rounded-2xl border-2 border-dashed border-amber-300 bg-amber-50/50 hover:bg-amber-100/60 p-6 flex flex-col items-center justify-center text-center gap-3 transition-all min-h-[220px]"
            >
              <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Lock className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-amber-800 bg-amber-200/80 px-2 py-0.5 rounded-full">
                  Límite de Invitado (3 productos)
                </span>
                <h4 className="font-extrabold text-slate-900 text-sm mt-2">
                  Desbloquea tu Despensa Ilimitada
                </h4>
                <p className="text-xs text-slate-600 mt-1 max-w-xs">
                  Inicia sesión gratis para registrar todo tu stock, configurar avisos de caducidad y alertas de reposición.
                </p>
              </div>
              <button
                onClick={onOpenAuth}
                className="mt-1 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shadow-xs"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Conectar Cuenta</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Add New Pantry Item Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl border border-slate-100 p-5 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-extrabold text-slate-900 text-base">
                Nuevo Producto para Despensa
              </h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-700">
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateItem} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Nombre del Producto *
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  value={newName}
                  onChange={e => setNewName(e.target.value)}
                  placeholder="Ej: Pasta de dientes, Garbanzos, Aceite..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Stock Inicial
                  </label>
                  <input
                    type="number"
                    step="any"
                    min={0}
                    required
                    value={newStock}
                    onChange={e => setNewStock(parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Unidad
                  </label>
                  <select
                    value={newUnit}
                    onChange={e => setNewUnit(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-white"
                  >
                    <option value="gr">gr</option>
                    <option value="kg">kg</option>
                    <option value="ml">ml</option>
                    <option value="L">L</option>
                    <option value="unidades">unidades</option>
                    <option value="dientes">dientes</option>
                    <option value="cucharadas">cucharadas</option>
                    <option value="latas">latas</option>
                    <option value="paquetes">paquetes</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Categoría
                </label>
                <select
                  value={newCategory}
                  onChange={e => setNewCategory(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-white"
                >
                  {PANTRY_CATEGORIES.map(cat => (
                    <option key={cat.name} value={cat.name}>{cat.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Umbral para Alerta de Stock Mínimo
                </label>
                <input
                  type="number"
                  step="any"
                  min={0}
                  required
                  value={newThreshold}
                  onChange={e => setNewThreshold(parseFloat(e.target.value) || 0)}
                  placeholder="Ej: 200"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
                <span className="text-[11px] text-slate-500 mt-0.5 block">
                  Te avisará cuando el stock baje de esta cantidad
                </span>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t">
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
                  Guardar en Despensa
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
