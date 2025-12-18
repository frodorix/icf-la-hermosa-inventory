import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { InventoryItem, Area } from '@/types';
import { format } from 'date-fns';

/**
 * Export inventory data to PDF
 * Professional format with ICF La Hermosa branding
 */
export function exportInventoryToPDF(
  items: InventoryItem[],
  areas: Area[],
  options: {
    title?: string;
    includeAreaSummary?: boolean;
    filterByArea?: string;
  } = {}
) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  
  // Header
  doc.setFontSize(20);
  doc.setTextColor(37, 99, 235); // Blue color
  doc.text('ICF La Hermosa', pageWidth / 2, 20, { align: 'center' });
  
  doc.setFontSize(14);
  doc.setTextColor(0, 0, 0);
  doc.text(options.title || 'Reporte de Inventario', pageWidth / 2, 30, { align: 'center' });
  
  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text(`Generado: ${format(new Date(), 'dd/MM/yyyy HH:mm')}`, pageWidth / 2, 37, { align: 'center' });
  
  let yPosition = 45;

  // Summary Statistics
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalValue = items.reduce((sum, item) => sum + (item.value || 0) * item.quantity, 0);
  
  doc.setFontSize(11);
  doc.setTextColor(0, 0, 0);
  doc.text(`Total de Artículos: ${items.length}`, 14, yPosition);
  doc.text(`Cantidad Total: ${totalItems}`, 14, yPosition + 7);
  doc.text(`Valor Total: $${totalValue.toLocaleString('es-CR', { minimumFractionDigits: 2 })}`, 14, yPosition + 14);
  
  yPosition += 25;

  // Area Summary (if requested)
  if (options.includeAreaSummary) {
    doc.setFontSize(12);
    doc.setFont(undefined, 'bold');
    doc.text('Resumen por Área', 14, yPosition);
    yPosition += 7;
    
    const areaMap = new Map(areas.map(a => [a.id, a.name]));
    const areaSummary = items.reduce((acc, item) => {
      const areaName = areaMap.get(item.areaId) || 'Desconocida';
      if (!acc[areaName]) {
        acc[areaName] = { count: 0, value: 0 };
      }
      acc[areaName].count += item.quantity;
      acc[areaName].value += (item.value || 0) * item.quantity;
      return acc;
    }, {} as Record<string, { count: number; value: number }>);

    const summaryData = Object.entries(areaSummary).map(([area, data]) => [
      area,
      data.count.toString(),
      `$${data.value.toLocaleString('es-CR', { minimumFractionDigits: 2 })}`
    ]);

    autoTable(doc, {
      startY: yPosition,
      head: [['Área', 'Cantidad', 'Valor']],
      body: summaryData,
      theme: 'grid',
      headStyles: { fillColor: [37, 99, 235] },
      margin: { left: 14, right: 14 }
    });

    yPosition = (doc as any).lastAutoTable.finalY + 10;
  }

  // Inventory Items Table
  doc.setFontSize(12);
  doc.setFont(undefined, 'bold');
  doc.text('Detalle de Inventario', 14, yPosition);
  yPosition += 7;

  const areaMap = new Map(areas.map(a => [a.id, a.name]));
  const tableData = items.map(item => [
    item.name,
    areaMap.get(item.areaId) || 'N/A',
    item.quantity.toString(),
    item.condition,
    item.value ? `$${item.value.toFixed(2)}` : 'N/A',
    item.value ? `$${(item.value * item.quantity).toFixed(2)}` : 'N/A'
  ]);

  autoTable(doc, {
    startY: yPosition,
    head: [['Artículo', 'Área', 'Cant.', 'Condición', 'Valor Unit.', 'Valor Total']],
    body: tableData,
    theme: 'striped',
    headStyles: { fillColor: [37, 99, 235] },
    margin: { left: 14, right: 14 },
    styles: { fontSize: 9 },
    columnStyles: {
      0: { cellWidth: 50 },
      1: { cellWidth: 40 },
      2: { cellWidth: 20, halign: 'center' },
      3: { cellWidth: 25 },
      4: { cellWidth: 25, halign: 'right' },
      5: { cellWidth: 25, halign: 'right' }
    }
  });

  // Footer
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text(
      `Página ${i} de ${pageCount}`,
      pageWidth / 2,
      doc.internal.pageSize.getHeight() - 10,
      { align: 'center' }
    );
  }

  // Save PDF
  const fileName = `inventario_icf_${format(new Date(), 'yyyyMMdd_HHmmss')}.pdf`;
  doc.save(fileName);
}

/**
 * Export area-specific inventory to PDF
 */
export function exportAreaInventoryToPDF(
  areaName: string,
  items: InventoryItem[]
) {
  exportInventoryToPDF(items, [], {
    title: `Inventario - ${areaName}`,
    includeAreaSummary: false
  });
}
