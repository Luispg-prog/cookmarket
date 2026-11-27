import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { ShoppingItem, PlannedRecipe, PantryItem, StockAlert } from '../types';
import { formatUnit } from './calculator';

/**
 * Generates and downloads a clean, professional PDF of the Shopping List
 */
export function generateShoppingListPDF(
  shoppingList: ShoppingItem[],
  plannedRecipes: PlannedRecipe[],
  deductPantryStock: boolean
): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const now = new Date();
  const dateFormatted = now.toLocaleDateString('es-ES', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  const timeFormatted = now.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });

  const toBuyItems = shoppingList.filter(item => item.toBuyQuantity > 0);
  const totalServings = plannedRecipes.reduce((sum, p) => sum + p.servings * (p.frequency || 1), 0);

  // 1. Header background bar
  doc.setFillColor(16, 149, 107); // Emerald 600
  doc.rect(0, 0, 210, 28, 'F');

  // Title & Brand
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('GASTROPLAN  |  LISTA DE LA COMPRA', 14, 13);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`Generada: ${dateFormatted} a las ${timeFormatted}`, 14, 21);

  // Top info cards / Summary
  doc.setTextColor(30, 41, 59);
  doc.setFontSize(9);
  
  // Grey summary panel
  doc.setFillColor(241, 245, 249);
  doc.roundedRect(14, 33, 182, 17, 2, 2, 'F');

  doc.setFont('helvetica', 'bold');
  doc.text(`Platos planificados:`, 18, 40);
  doc.setFont('helvetica', 'normal');
  doc.text(`${plannedRecipes.length} recetas (${totalServings} raciones)`, 52, 40);

  doc.setFont('helvetica', 'bold');
  doc.text(`Productos a comprar:`, 18, 46);
  doc.setFont('helvetica', 'normal');
  doc.text(`${toBuyItems.length} artículos`, 52, 46);

  doc.setFont('helvetica', 'bold');
  doc.text(`Modo despensa:`, 115, 40);
  doc.setFont('helvetica', 'normal');
  doc.text(
    deductPantryStock ? 'Descontando stock existente en casa' : 'Cantidades completas de recetas',
    142,
    40
  );

  doc.setFont('helvetica', 'bold');
  doc.text(`Estado:`, 115, 46);
  doc.setFont('helvetica', 'normal');
  const checkedCount = toBuyItems.filter(i => i.checked).length;
  doc.text(`${checkedCount} de ${toBuyItems.length} comprados`, 142, 46);

  // Table rows prepared
  const tableData = toBuyItems.map(item => {
    const origin = item.sourceRecipes.length > 0
      ? item.sourceRecipes.map(r => r.daySlot ? `${r.recipeTitle} (${r.portionCount}p - ${r.daySlot})` : `${r.recipeTitle} (${r.portionCount}p)`).join('; ')
      : item.isManual
      ? 'Añadido manual'
      : '-';

    const pantryNote = deductPantryStock && item.inPantryQuantity > 0
      ? `${item.inPantryQuantity} ${formatUnit(item.unit)}`
      : '-';

    return [
      item.checked ? '[X]' : '[  ]',
      item.name,
      item.category,
      `${item.toBuyQuantity} ${formatUnit(item.unit)}`,
      pantryNote,
      origin,
    ];
  });

  // Render Table with autoTable
  autoTable(doc, {
    startY: 55,
    head: [['[ ]', 'Producto', 'Categoría / Pasillo', 'A Comprar', 'En Despensa', 'Recetas de Origen']],
    body: tableData,
    theme: 'grid',
    styles: {
      fontSize: 8.5,
      cellPadding: 2.8,
      textColor: [30, 41, 59],
      valign: 'middle',
    },
    headStyles: {
      fillColor: [16, 149, 107],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 9,
    },
    columnStyles: {
      0: { cellWidth: 10, halign: 'center', fontStyle: 'bold' },
      1: { cellWidth: 42, fontStyle: 'bold' },
      2: { cellWidth: 32 },
      3: { cellWidth: 24, fontStyle: 'bold', halign: 'right' },
      4: { cellWidth: 22, halign: 'center' },
      5: { cellWidth: 52, fontSize: 7.5 },
    },
    didDrawPage: data => {
      // Footer page numbering
      const pageNumber = doc.getNumberOfPages();
      doc.setFontSize(8);
      doc.setTextColor(148, 163, 184);
      doc.text(
        `GastroPlan - Página ${data.pageNumber} de ${pageNumber}`,
        14,
        290
      );
    },
  });

  // Save / trigger browser download
  const fileDate = now.toISOString().slice(0, 10);
  doc.save(`GastroPlan_Lista_Compra_${fileDate}.pdf`);
}

/**
 * Generates and downloads a clean, professional PDF of the Pantry Inventory & Stock
 */
export function generatePantryStockPDF(
  pantry: PantryItem[],
  alerts: StockAlert[]
): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const now = new Date();
  const dateFormatted = now.toLocaleDateString('es-ES', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  const timeFormatted = now.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });

  const depletedCount = pantry.filter(i => i.currentStock <= 0).length;
  const lowCount = pantry.filter(i => i.currentStock > 0 && i.currentStock <= i.minAlertStock).length;
  const okCount = pantry.length - depletedCount - lowCount;

  // 1. Header background bar
  doc.setFillColor(15, 118, 110); // Teal 700
  doc.rect(0, 0, 210, 28, 'F');

  // Title & Brand
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('GASTROPLAN  |  INFORME DE STOCK Y DESPENSA', 14, 13);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`Inventario actualizado al: ${dateFormatted} a las ${timeFormatted}`, 14, 21);

  // 2. Summary KPI Box
  doc.setFillColor(241, 245, 249);
  doc.roundedRect(14, 33, 182, 17, 2, 2, 'F');

  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 41, 59);

  doc.text('Total productos:', 18, 40);
  doc.setFont('helvetica', 'normal');
  doc.text(`${pantry.length}`, 48, 40);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(190, 18, 60); // Red
  doc.text('Agotados (0 stock):', 18, 46);
  doc.text(`${depletedCount}`, 52, 46);

  doc.setTextColor(180, 83, 9); // Amber
  doc.setFont('helvetica', 'bold');
  doc.text('Bajo mínimo:', 95, 40);
  doc.text(`${lowCount}`, 120, 40);

  doc.setTextColor(15, 118, 110); // Teal
  doc.setFont('helvetica', 'bold');
  doc.text('Stock óptimo:', 95, 46);
  doc.text(`${okCount}`, 120, 46);

  doc.setTextColor(30, 41, 59);
  doc.setFont('helvetica', 'bold');
  doc.text('Total alertas:', 150, 43);
  doc.setFont('helvetica', 'normal');
  doc.text(`${alerts.length} avisos`, 172, 43);

  // 3. Table Rows
  const tableData = pantry
    .sort((a, b) => {
      // Depleted first, then low, then name
      const aDepleted = a.currentStock <= 0;
      const bDepleted = b.currentStock <= 0;
      if (aDepleted && !bDepleted) return -1;
      if (!aDepleted && bDepleted) return 1;
      const aLow = a.currentStock <= a.minAlertStock;
      const bLow = b.currentStock <= b.minAlertStock;
      if (aLow && !bLow) return -1;
      if (!aLow && bLow) return 1;
      return a.name.localeCompare(b.name);
    })
    .map(item => {
      let estado = 'Óptimo';
      if (item.currentStock <= 0) {
        estado = '¡AGOTADO!';
      } else if (item.currentStock <= item.minAlertStock) {
        estado = 'Bajo Mínimo';
      }

      return [
        estado,
        item.name,
        item.category,
        `${item.currentStock} ${formatUnit(item.unit)}`,
        `${item.minAlertStock} ${formatUnit(item.unit)}`,
      ];
    });

  autoTable(doc, {
    startY: 55,
    head: [['Estado', 'Producto', 'Categoría', 'Stock Actual', 'Umbral Alerta Mínimo']],
    body: tableData,
    theme: 'grid',
    styles: {
      fontSize: 8.5,
      cellPadding: 2.8,
      textColor: [30, 41, 59],
      valign: 'middle',
    },
    headStyles: {
      fillColor: [15, 118, 110],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 9,
    },
    columnStyles: {
      0: { cellWidth: 26, fontStyle: 'bold', halign: 'center' },
      1: { cellWidth: 55, fontStyle: 'bold' },
      2: { cellWidth: 42 },
      3: { cellWidth: 30, halign: 'right', fontStyle: 'bold' },
      4: { cellWidth: 29, halign: 'right' },
    },
    didParseCell: data => {
      // Highlight depleted rows or status
      if (data.section === 'body' && data.column.index === 0) {
        const val = data.cell.raw;
        if (val === '¡AGOTADO!') {
          data.cell.styles.textColor = [190, 18, 60]; // Red
          data.cell.styles.fillColor = [255, 241, 242]; // Light red
        } else if (val === 'Bajo Mínimo') {
          data.cell.styles.textColor = [180, 83, 9]; // Amber
          data.cell.styles.fillColor = [254, 243, 199]; // Light amber
        } else {
          data.cell.styles.textColor = [16, 149, 107]; // Green
        }
      }
    },
    didDrawPage: data => {
      const pageNumber = doc.getNumberOfPages();
      doc.setFontSize(8);
      doc.setTextColor(148, 163, 184);
      doc.text(
        `GastroPlan - Control de Stock - Página ${data.pageNumber} de ${pageNumber}`,
        14,
        290
      );
    },
  });

  const fileDate = now.toISOString().slice(0, 10);
  doc.save(`GastroPlan_Stock_Despensa_${fileDate}.pdf`);
}
