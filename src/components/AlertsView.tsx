import React from 'react';
import { AlertTriangle, PackageX, ShoppingCart, Plus, CheckCircle2, ArrowRight } from 'lucide-react';
import { StockAlert, PantryItem, PantryCategory } from '../types';
import { formatUnit } from '../utils/calculator';

interface AlertsViewProps {
  alerts: StockAlert[];
  pantry: PantryItem[];
  onAddAllAlertsToShopping: () => void;
  onAddSingleAlertToShopping: (name: string, quantity: number, unit: string, category: PantryCategory) => void;
  onQuickRestock: (itemId: string, restockQuantity: number) => void;
  onGoToShopping: () => void;
}

export const AlertsView: React.FC<AlertsViewProps> = ({
  alerts,
  pantry,
  onAddAllAlertsToShopping,
  onAddSingleAlertToShopping,
  onQuickRestock,
  onGoToShopping,
}) => {
  const depletedAlerts = alerts.filter(a => a.status === 'agotado');
  const criticalAlerts = alerts.filter(a => a.status === 'critico');

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-rose-700 via-rose-800 to-amber-800 rounded-3xl p-6 sm:p-8 text-white shadow-xl">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 bg-rose-900/60 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-3">
            <AlertTriangle className="w-3.5 h-3.5 text-rose-300" />
            <span>Sistema Inteligente de Alertas de Stock</span>
          </div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight">
            Control de Productos Agotados y Críticos
          </h1>
          <p className="text-rose-100 text-xs sm:text-sm mt-2 leading-relaxed">
            Te avisamos antes de que te quedes sin ingredientes clave para cocinar tus recetas seleccionadas.
          </p>
        </div>

        {alerts.length > 0 && (
          <div className="mt-6 pt-5 border-t border-rose-600/50 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="text-xs sm:text-sm font-bold text-rose-100">
                {depletedAlerts.length} productos agotados • {criticalAlerts.length} bajo stock mínimo
              </span>
            </div>

            <button
              onClick={onAddAllAlertsToShopping}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-rose-900 hover:bg-rose-50 font-black text-xs sm:text-sm shadow-md transition-all active:scale-95"
            >
              <ShoppingCart className="w-4 h-4 text-rose-700" />
              <span>Añadir Todos a la Lista de la Compra</span>
            </button>
          </div>
        )}
      </div>

      {/* No alerts state */}
      {alerts.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-12 text-center max-w-md mx-auto space-y-3">
          <div className="w-16 h-16 rounded-3xl bg-emerald-50 text-emerald-600 mx-auto flex items-center justify-center">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h3 className="font-extrabold text-slate-800 text-base">
            ¡Tu despensa está completamente surtida!
          </h3>
          <p className="text-slate-500 text-xs">
            No tienes ningún producto agotado ni por debajo de su umbral mínimo de seguridad.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Section 1: Depleted items (0 stock) */}
          {depletedAlerts.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-rose-600 animate-ping" />
                <h2 className="font-extrabold text-slate-900 text-lg sm:text-xl flex items-center gap-2">
                  <span>Productos Completamente Agotados (0 stock)</span>
                  <span className="text-xs bg-rose-100 text-rose-800 font-bold px-2 py-0.5 rounded-full">
                    {depletedAlerts.length}
                  </span>
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {depletedAlerts.map(alert => (
                  <div
                    key={alert.itemId}
                    className="bg-white border-2 border-rose-300 rounded-2xl p-4 shadow-xs flex flex-col justify-between gap-3 relative overflow-hidden"
                  >
                    <div className="absolute top-0 right-0 w-2 h-full bg-rose-500" />

                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                          {alert.category}
                        </span>
                        <span className="text-xs font-black text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-md flex items-center gap-1">
                          <PackageX className="w-3.5 h-3.5 text-rose-600" /> 0 {formatUnit(alert.unit)}
                        </span>
                      </div>

                      <h3 className="font-bold text-slate-900 text-base mt-2">
                        {alert.name}
                      </h3>
                      <p className="text-xs text-rose-600 font-semibold mt-0.5">
                        ¡Se ha agotado por completo en tu despensa!
                      </p>
                    </div>

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                      <button
                        onClick={() => onQuickRestock(alert.itemId, alert.minAlertStock || 1)}
                        className="text-xs font-bold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-2.5 py-1.5 rounded-xl transition-colors"
                      >
                        + Reponer en casa
                      </button>

                      <button
                        onClick={() => onAddSingleAlertToShopping(alert.name, alert.minAlertStock || 1, alert.unit, alert.category)}
                        className="inline-flex items-center gap-1 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 px-3 py-1.5 rounded-xl shadow-xs transition-colors"
                      >
                        <ShoppingCart className="w-3.5 h-3.5" />
                        <span>Añadir a compra</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Section 2: Critical / Low items */}
          {criticalAlerts.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-500" />
                <h2 className="font-extrabold text-slate-900 text-lg sm:text-xl flex items-center gap-2">
                  <span>Productos con Stock Crítico (Bajo Mínimo)</span>
                  <span className="text-xs bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded-full">
                    {criticalAlerts.length}
                  </span>
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {criticalAlerts.map(alert => (
                  <div
                    key={alert.itemId}
                    className="bg-white border border-amber-300 rounded-2xl p-4 shadow-xs flex flex-col justify-between gap-3 relative overflow-hidden"
                  >
                    <div className="absolute top-0 right-0 w-2 h-full bg-amber-400" />

                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                          {alert.category}
                        </span>
                        <span className="text-xs font-bold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-md">
                          Quedan: {alert.currentStock} {formatUnit(alert.unit)}
                        </span>
                      </div>

                      <h3 className="font-bold text-slate-900 text-base mt-2">
                        {alert.name}
                      </h3>
                      <p className="text-xs text-amber-700 mt-0.5">
                        Por debajo del mínimo de seguridad ({alert.minAlertStock} {formatUnit(alert.unit)})
                      </p>
                    </div>

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                      <button
                        onClick={() => onQuickRestock(alert.itemId, alert.minAlertStock)}
                        className="text-xs font-bold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-2.5 py-1.5 rounded-xl transition-colors"
                      >
                        + Reponer
                      </button>

                      <button
                        onClick={() => onAddSingleAlertToShopping(alert.name, alert.minAlertStock, alert.unit, alert.category)}
                        className="inline-flex items-center gap-1 text-xs font-bold text-slate-800 bg-amber-100 hover:bg-amber-200 px-3 py-1.5 rounded-xl border border-amber-300 transition-colors"
                      >
                        <ShoppingCart className="w-3.5 h-3.5 text-amber-700" />
                        <span>Añadir a lista</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Bottom link to shopping */}
          <div className="pt-4 flex justify-end">
            <button
              onClick={onGoToShopping}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-slate-900 text-white font-bold text-xs sm:text-sm hover:bg-slate-800 shadow-md transition-all"
            >
              <span>Ir a la Lista de la Compra</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
