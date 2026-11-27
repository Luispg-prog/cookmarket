import React, { useState } from 'react';
import { ChefHat, ShoppingCart, CalendarDays, Package, AlertTriangle, Plus, Share2, LogIn, CheckCircle2, LoaderCircle, Menu, X } from 'lucide-react';
import { ActiveTab, StockAlert } from '../types';
import { useAuth } from '../context/AuthContext';

const brandLogo = '/logo-cook-market.png';

interface NavbarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  plannedCount: number;
  shoppingItemsCount: number;
  stockAlerts: StockAlert[];
  onOpenUploadRecipe: () => void;
  onOpenExport: () => void;
  onOpenAuth: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  plannedCount,
  shoppingItemsCount,
  stockAlerts,
  onOpenUploadRecipe,
  onOpenExport,
  onOpenAuth,
}) => {
  const { user, loading } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const criticalCount = stockAlerts.length;
  const outOfStockCount = stockAlerts.filter(a => a.status === 'agotado').length;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#123a59]/10 shadow-[0_8px_30px_rgba(18,58,89,0.08)] print:hidden">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-y-2 py-2 md:flex-nowrap md:h-20 md:py-0">
          {/* Logo & Brand */}
          <div className="flex items-center gap-2 sm:gap-3 cursor-pointer" onClick={() => setActiveTab('recipes')}>
            <div className="w-10 h-10 sm:w-14 sm:h-14 rounded-2xl bg-white p-1 shadow-[0_8px_20px_rgba(18,58,89,0.12)] ring-1 ring-[#123a59]/10">
              <img src={brandLogo} alt="Cook Market logo" className="w-full h-full object-contain" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-lg sm:text-2xl tracking-tight text-[#123a59]">
                  Cook<span className="text-[#f7a63b]">Market</span>
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-[#f7a63b]/12 text-[#123a59] px-2 py-0.5 rounded-full hidden sm:inline-block">
                  Mes & Despensa
                </span>
              </div>
              <p className="text-xs text-[#123a59]/70 hidden sm:block">
                Recetas comunitarias, despensa privada y planificación
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="ml-auto inline-flex items-center justify-center p-2 rounded-xl text-[#123a59] bg-[#123a59]/5 hover:bg-[#123a59]/10 transition-colors md:hidden"
            aria-label={isMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={isMenuOpen}
            aria-controls="primary-navigation"
          >
            {isMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          {/* Quick Actions */}
          <div className="ml-auto flex w-full items-center justify-end gap-1 sm:gap-3 md:w-auto">
            <button
              onClick={onOpenExport}
              title="Exportar y compartir lista"
              aria-label="Exportar y compartir lista"
              className="inline-flex items-center justify-center gap-1.5 p-2 sm:px-3 sm:py-2 text-xs sm:text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
            >
              <Share2 className="w-4 h-4 text-slate-600" />
              <span className="hidden md:inline">Compartir Lista</span>
            </button>

            <button
              onClick={onOpenUploadRecipe}
              title="Subir Receta"
              aria-label="Subir Receta"
              className="inline-flex items-center justify-center gap-1.5 p-2 sm:px-3.5 sm:py-2 text-xs sm:text-sm font-bold text-white bg-[#123a59] hover:bg-[#0d2a42] rounded-xl shadow-[0_10px_25px_rgba(18,58,89,0.2)] transition-all active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Subir Receta</span>
            </button>

            {/* Auth / Profile button */}
            {user ? (
              <button
                onClick={onOpenAuth}
                className="flex items-center gap-2 p-1.5 sm:px-3 sm:py-1.5 rounded-2xl border border-[#123a59]/15 bg-[#f7a63b]/8 hover:bg-[#f7a63b]/12 transition-all active:scale-95 text-left"
                title={`Conectado como ${user.displayName || user.email}`}
              >
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || 'Usuario'}
                    className="w-7 h-7 sm:w-8 sm:h-8 rounded-full object-cover ring-2 ring-[#f7a63b]"
                  />
                ) : (
                  <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#123a59] text-white font-bold text-xs flex items-center justify-center">
                    {user.displayName?.charAt(0) || user.email?.charAt(0) || 'U'}
                  </div>
                )}
                <div className="text-left leading-tight">
                  <span className="block max-w-[140px] truncate text-xs font-bold text-slate-800">
                    {user.displayName || user.email || 'Mi Cuenta'}
                  </span>
                  <span className="hidden sm:flex text-[9px] sm:text-[10px] text-[#123a59] font-semibold items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    Conectado
                  </span>
                </div>
              </button>
            ) : loading ? (
              <button
                type="button"
                disabled
                className="inline-flex items-center justify-center gap-1.5 p-2 sm:px-3 sm:py-2 text-xs font-semibold text-slate-500 bg-slate-50 border border-slate-200 rounded-xl"
                aria-live="polite"
                aria-label="Verificando sesión"
              >
                <LoaderCircle className="w-4 h-4 animate-spin" />
                <span className="hidden sm:inline">Verificando...</span>
              </button>
            ) : (
              <button
                onClick={onOpenAuth}
                title="Iniciar Sesión"
                aria-label="Iniciar Sesión"
                className="inline-flex items-center justify-center gap-1.5 p-2 sm:px-3 sm:py-2 text-xs sm:text-sm font-bold text-[#123a59] bg-[#f7a63b]/8 hover:bg-[#f7a63b]/12 border border-[#123a59]/15 rounded-xl transition-all active:scale-95"
              >
                <LogIn className="w-4 h-4 text-emerald-600" />
                <span className="hidden sm:inline">Iniciar Sesión</span>
              </button>
            )}

          </div>
        </div>

        {/* Tab Navigation */}
        <nav
          id="primary-navigation"
          className={`${isMenuOpen ? 'grid' : 'hidden'} md:grid grid-cols-2 md:grid-cols-5 gap-2 md:gap-3 md:space-x-0 md:overflow-x-auto no-scrollbar py-2 border-t border-slate-100`}
        >
          <button
            onClick={() => { setActiveTab('recipes'); setIsMenuOpen(false); }}
            className={`flex min-w-0 w-full items-center justify-center md:min-w-[200px] md:justify-center gap-1.5 sm:gap-2 px-2 sm:px-4 py-2 rounded-xl text-center md:text-center text-xs sm:text-sm font-semibold transition-all md:whitespace-nowrap ${
              activeTab === 'recipes'
              ? 'bg-[#123a59] text-white shadow-[0_6px_16px_rgba(18,58,89,0.22)]'
              : 'text-slate-600 hover:text-[#123a59] hover:bg-[#123a59]/5'
            }`}
          >
            <ChefHat className="w-4 h-4" />
            <span>Recetario</span>
          </button>

          <button
            onClick={() => { setActiveTab('planner'); setIsMenuOpen(false); }}
            className={`relative flex min-w-0 w-full items-center justify-center md:min-w-[200px] md:justify-center gap-1.5 sm:gap-2 px-2 sm:px-4 py-2 rounded-xl text-center md:text-center text-xs sm:text-sm font-semibold transition-all md:whitespace-nowrap ${
              activeTab === 'planner'
                ? 'bg-[#123a59] text-white shadow-[0_6px_16px_rgba(18,58,89,0.22)]'
                : 'text-slate-600 hover:text-[#123a59] hover:bg-[#123a59]/5'
            }`}
          >
            <CalendarDays className="w-4 h-4" />
            <span>Plan del Mes</span>
            {plannedCount > 0 && (
              <span
                className={`ml-0 md:ml-1 text-[11px] font-bold px-1.5 py-0.5 rounded-full ${
                  activeTab === 'planner'
                    ? 'bg-[#0d2a42] text-white'
                    : 'bg-[#f7a63b]/15 text-[#123a59]'
                }`}
              >
                {plannedCount}
              </span>
            )}
          </button>

          <button
            onClick={() => { setActiveTab('shopping'); setIsMenuOpen(false); }}
            className={`relative flex min-w-0 w-full items-center justify-center md:min-w-[200px] md:justify-center gap-1.5 sm:gap-2 px-2 sm:px-4 py-2 rounded-xl text-center md:text-center text-xs sm:text-sm font-semibold transition-all md:whitespace-nowrap ${
              activeTab === 'shopping'
                ? 'bg-[#123a59] text-white shadow-[0_6px_16px_rgba(18,58,89,0.22)]'
                : 'text-slate-600 hover:text-[#123a59] hover:bg-[#123a59]/5'
            }`}
          >
            <ShoppingCart className="w-4 h-4" />
            <span>Lista de Compra</span>
            {shoppingItemsCount > 0 && (
              <span
                className={`ml-0 md:ml-1 text-[11px] font-bold px-1.5 py-0.5 rounded-full ${
                  activeTab === 'shopping'
                    ? 'bg-[#0d2a42] text-white'
                    : 'bg-[#f7a63b] text-[#123a59]'
                }`}
              >
                {shoppingItemsCount}
              </span>
            )}
          </button>

          <button
            onClick={() => { setActiveTab('pantry'); setIsMenuOpen(false); }}
            className={`flex min-w-0 w-full items-center justify-center md:min-w-[200px] md:justify-center gap-1.5 sm:gap-2 px-2 sm:px-4 py-2 rounded-xl text-center md:text-center text-xs sm:text-sm font-semibold transition-all md:whitespace-nowrap ${
              activeTab === 'pantry'
                ? 'bg-[#123a59] text-white shadow-[0_6px_16px_rgba(18,58,89,0.22)]'
                : 'text-slate-600 hover:text-[#123a59] hover:bg-[#123a59]/5'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>Mi Despensa</span>
          </button>

          <button
            onClick={() => { setActiveTab('alerts'); setIsMenuOpen(false); }}
            className={`relative last:col-span-2 last:w-1/2 last:justify-self-center last:flex-col last:gap-1 md:last:col-span-1 md:last:min-w-[200px] md:last:w-full md:last:justify-self-auto md:last:flex-row md:last:flex-wrap xl:last:flex-nowrap md:last:gap-2 flex min-w-0 w-full items-center justify-center md:justify-center flex-wrap md:flex-nowrap gap-1.5 sm:gap-2 px-2 sm:px-4 py-2 rounded-xl text-center md:text-center text-xs sm:text-sm font-semibold transition-all md:whitespace-nowrap ${
              activeTab === 'alerts'
                ? 'bg-[#f7a63b] text-[#123a59] shadow-[0_6px_16px_rgba(247,166,59,0.22)]'
                : criticalCount > 0
                ? 'text-[#123a59] bg-[#f7a63b]/12 hover:bg-[#f7a63b]/18 border border-[#f7a63b]/30'
                : 'text-slate-600 hover:text-[#123a59] hover:bg-[#123a59]/5'
            }`}
          >
            <span className="relative flex w-full items-center justify-center gap-2 md:w-auto md:justify-center">
              <AlertTriangle className={`absolute left-0 w-4 h-4 md:static ${criticalCount > 0 && activeTab !== 'alerts' ? 'text-rose-600' : ''}`} />
              <span className="w-full text-center md:w-auto md:text-center">Alertas de Stock</span>
            </span>
            {criticalCount > 0 && (
              <span
                className={`ml-0 text-[11px] font-bold px-2 py-0.5 rounded-full md:ml-1 ${
                  activeTab === 'alerts'
                    ? 'bg-[#123a59] text-white'
                    : 'bg-[#f7a63b] text-[#123a59]'
                }`}
              >
                {outOfStockCount > 0 ? `${outOfStockCount} agotado${outOfStockCount > 1 ? 's' : ''}` : criticalCount}
              </span>
            )}
          </button>
        </nav>
      </div>
    </header>
  );
};
