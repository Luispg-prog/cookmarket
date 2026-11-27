import React, { useState } from 'react';
import { X, Share2, Copy, Check, MessageSquare, FileSpreadsheet, FileJson, Printer, Upload, Download, FileText } from 'lucide-react';
import { ShoppingItem, PlannedRecipe, Recipe, PantryItem, StockAlert } from '../types';
import { formatWhatsAppShoppingList, formatCSV } from '../utils/calculator';
import { generateShoppingListPDF, generatePantryStockPDF } from '../utils/pdfGenerator';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  shoppingList: ShoppingItem[];
  plannedRecipes: PlannedRecipe[];
  recipes: Recipe[];
  pantry: PantryItem[];
  stockAlerts?: StockAlert[];
  deductPantryStock: boolean;
  onImportBackup?: (data: { recipes?: Recipe[]; planned?: PlannedRecipe[]; pantry?: PantryItem[] }) => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  onClose,
  shoppingList,
  plannedRecipes,
  recipes,
  pantry,
  stockAlerts = [],
  deductPantryStock,
  onImportBackup,
}) => {
  if (!isOpen) return null;

  const [copied, setCopied] = useState<string | null>(null);

  const totalServings = plannedRecipes.reduce((sum, p) => sum + p.servings * (p.frequency || 1), 0);
  const waText = formatWhatsAppShoppingList(shoppingList, plannedRecipes.length, totalServings, deductPantryStock);
  const csvContent = formatCSV(shoppingList);

  const handleDownloadShoppingPDF = () => {
    generateShoppingListPDF(shoppingList, plannedRecipes, deductPantryStock);
  };

  const handleDownloadPantryPDF = () => {
    generatePantryStockPDF(pantry, stockAlerts);
  };

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(waText);
      setCopied('text');
      setTimeout(() => setCopied(null), 2500);
    } catch {
      // fallback
    }
  };

  const handleOpenWhatsApp = () => {
    const encoded = encodeURIComponent(waText);
    window.open(`https://api.whatsapp.com/send?text=${encoded}`, '_blank');
  };

  const handleDownloadCSV = () => {
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `lista_compras_gastroplan_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadJSON = () => {
    const fullBackup = {
      exportedAt: new Date().toISOString(),
      appName: 'GastroPlan',
      shoppingList: shoppingList.filter(i => i.toBuyQuantity > 0),
      plannedRecipes,
      pantrySummary: pantry.map(p => ({ name: p.name, stock: p.currentStock, unit: p.unit })),
      recipes: recipes.map(r => ({ id: r.id, title: r.title, servings: r.servings, isCustom: r.isCustom }))
    };

    const blob = new Blob([JSON.stringify(fullBackup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `gastroplan_compras_compartido_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string;
        const parsed = JSON.parse(content);
        if (onImportBackup) {
          onImportBackup({
            recipes: parsed.recipes,
            planned: parsed.plannedRecipes,
            pantry: parsed.pantry
          });
          onClose();
        }
      } catch (err) {
        alert('El archivo seleccionado no tiene el formato JSON válido.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs animate-fadeIn overflow-y-auto">
      <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden border border-slate-100 my-8 flex flex-col">
        {/* Header */}
        <div className="p-5 bg-gradient-to-r from-emerald-600 to-teal-600 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-xs flex items-center justify-center text-white">
              <Share2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-black leading-tight">
                Exportar y Compartir Lista de la Compra
              </h2>
              <p className="text-xs text-emerald-100 mt-0.5">
                Envía por WhatsApp, descarga en archivo compartido o imprime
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

        {/* Content */}
        <div className="p-6 space-y-6 overflow-y-auto max-h-[75vh]">
          {/* WhatsApp share card */}
          <div className="bg-emerald-50/60 border border-emerald-200/80 rounded-2xl p-4 sm:p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-xs">
                  <MessageSquare className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">
                    Compartir por WhatsApp / Mensajería
                  </h3>
                  <p className="text-xs text-slate-500">
                    Organizado por pasillos del supermercado con casillas
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopyText}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-white text-slate-700 hover:bg-slate-100 border border-slate-200 transition-colors shadow-2xs"
                >
                  {copied === 'text' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span>¡Copiado!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copiar</span>
                    </>
                  )}
                </button>
                <button
                  onClick={handleOpenWhatsApp}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 transition-colors shadow-xs"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Abrir WhatsApp</span>
                </button>
              </div>
            </div>

            {/* Preview Box */}
            <div className="bg-white p-3 rounded-xl border border-emerald-200/50 text-xs font-mono text-slate-700 max-h-36 overflow-y-auto whitespace-pre-wrap select-all">
              {waText}
            </div>
          </div>

          {/* Direct PDF Downloads Section */}
          <div className="bg-emerald-50/40 border border-emerald-200/90 rounded-2xl p-4 sm:p-5 space-y-3">
            <div>
              <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
                <FileText className="w-4 h-4 text-emerald-600" />
                <span>Descargas Oficiales en PDF</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Archivos en formato PDF listos para imprimir, guardar o enviar por correo
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              {/* Shopping List PDF */}
              <div className="bg-white border border-emerald-200/80 rounded-xl p-3.5 flex flex-col justify-between gap-3 shadow-2xs hover:shadow-xs transition-shadow">
                <div>
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-black text-xs">
                      PDF
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 text-xs">
                        Lista de la Compra en PDF
                      </h4>
                      <p className="text-[11px] text-slate-500">
                        {shoppingList.filter(i => i.toBuyQuantity > 0).length} productos con casillas y pasillos
                      </p>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleDownloadShoppingPDF}
                  className="w-full inline-flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 shadow-xs active:scale-98 transition-all"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Descargar Lista PDF</span>
                </button>
              </div>

              {/* Pantry Stock PDF */}
              <div className="bg-white border border-teal-200/80 rounded-xl p-3.5 flex flex-col justify-between gap-3 shadow-2xs hover:shadow-xs transition-shadow">
                <div>
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-teal-600 text-white flex items-center justify-center font-black text-xs">
                      PDF
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 text-xs">
                        Stock de Despensa en PDF
                      </h4>
                      <p className="text-[11px] text-slate-500">
                        {pantry.length} productos con alertas y mínimos
                      </p>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleDownloadPantryPDF}
                  className="w-full inline-flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-bold bg-teal-700 text-white hover:bg-teal-800 shadow-xs active:scale-98 transition-all"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Descargar Stock PDF</span>
                </button>
              </div>
            </div>
          </div>

          {/* Shared Files & Spreadsheets */}
          <div>
            <h3 className="font-bold text-slate-900 text-sm mb-3">
              Otros Formatos (Excel, JSON y Papel)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* CSV Excel */}
              <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl flex flex-col justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-teal-100 text-teal-800 flex items-center justify-center shrink-0">
                    <FileSpreadsheet className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-xs">
                      Descargar Hoja CSV (Excel / Sheets)
                    </h4>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Tabla completa con producto, categoría, cantidades y stock.
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleDownloadCSV}
                  className="w-full inline-flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-bold bg-white text-slate-800 border border-slate-200 hover:bg-slate-100 shadow-2xs"
                >
                  <Download className="w-3.5 h-3.5 text-teal-700" />
                  <span>Descargar .CSV</span>
                </button>
              </div>

              {/* JSON Backup / Share */}
              <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl flex flex-col justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-800 flex items-center justify-center shrink-0">
                    <FileJson className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-xs">
                      Archivo Compartido (.JSON)
                    </h4>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Para compartir con otra persona o crear copia de respaldo.
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleDownloadJSON}
                  className="w-full inline-flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-bold bg-white text-slate-800 border border-slate-200 hover:bg-slate-100 shadow-2xs"
                >
                  <Download className="w-3.5 h-3.5 text-indigo-700" />
                  <span>Descargar .JSON</span>
                </button>
              </div>
            </div>
          </div>

          {/* Print / PDF option */}
          <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                <Printer className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-xs sm:text-sm">
                  Imprimir o Guardar en PDF
                </h4>
                <p className="text-[11px] text-slate-500">
                  Formato de papel limpio con casillas para llevar al súper.
                </p>
              </div>
            </div>

            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-slate-900 text-white hover:bg-slate-800 shadow-xs"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Imprimir / PDF</span>
            </button>
          </div>

          {/* Import JSON */}
          {onImportBackup && (
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span className="flex items-center gap-1.5">
                <Upload className="w-4 h-4 text-slate-400" />
                <span>¿Tienes un archivo de lista compartido para cargar?</span>
              </span>
              <label className="cursor-pointer font-bold text-emerald-700 hover:underline">
                Seleccionar archivo .JSON
                <input
                  type="file"
                  accept=".json"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-200 transition-colors"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};
