import * as XLSX from 'xlsx';
import { InventoryItem, Area } from '@/types';
import { format } from 'date-fns';

/**
 * Export inventory data to Excel
 * Multiple sheets with formatted data
 */
export function exportInventoryToExcel(
  items: InventoryItem[],
  areas: Area[],
  options: {
    fileName?: string;
    includeAreaSummary?: boolean;
  } = {}
) {
  // Create workbook
  const workbook = XLSX.utils.book_new();

  // Sheet 1: Inventory Items
  const inventoryData = items.map(item => {
    const area = areas.find(a => a.id === item.areaId);
    return {
      'Artículo': item.name,
      'Descripción': item.description || '',
      'Área': area?.name || 'N/A',
      'Cantidad': item.quantity,
      'Condición': item.condition,
      'Valor Unitario': item.value || 0,
      'Valor Total': (item.value || 0) * item.quantity,
      'Fecha de Compra': item.purchaseDate ? format(new Date(item.purchaseDate), 'dd/MM/yyyy') : '',
      'Creado': format(new Date(item.createdAt), 'dd/MM/yyyy HH:mm'),
      'Actualizado': format(new Date(item.updatedAt), 'dd/MM/yyyy HH:mm')
    };
  });

  const inventorySheet = XLSX.utils.json_to_sheet(inventoryData);
  
  // Set column widths
  inventorySheet['!cols'] = [
    { wch: 30 }, // Artículo
    { wch: 40 }, // Descripción
    { wch: 25 }, // Área
    { wch: 10 }, // Cantidad
    { wch: 12 }, // Condición
    { wch: 15 }, // Valor Unitario
    { wch: 15 }, // Valor Total
    { wch: 15 }, // Fecha de Compra
    { wch: 18 }, // Creado
    { wch: 18 }  // Actualizado
  ];

  XLSX.utils.book_append_sheet(workbook, inventorySheet, 'Inventario');

  // Sheet 2: Summary by Area (if requested)
  if (options.includeAreaSummary) {
    const areaSummary = areas.map(area => {
      const areaItems = items.filter(item => item.areaId === area.id);
      const totalQuantity = areaItems.reduce((sum, item) => sum + item.quantity, 0);
      const totalValue = areaItems.reduce((sum, item) => sum + (item.value || 0) * item.quantity, 0);
      
      return {
        'Área': area.name,
        'Descripción': area.description || '',
        'Tipo': area.isCustom ? 'Personalizada' : 'Predefinida',
        'Cantidad de Artículos': areaItems.length,
        'Cantidad Total': totalQuantity,
        'Valor Total': totalValue
      };
    });

    const summarySheet = XLSX.utils.json_to_sheet(areaSummary);
    
    summarySheet['!cols'] = [
      { wch: 30 }, // Área
      { wch: 40 }, // Descripción
      { wch: 15 }, // Tipo
      { wch: 20 }, // Cantidad de Artículos
      { wch: 15 }, // Cantidad Total
      { wch: 15 }  // Valor Total
    ];

    XLSX.utils.book_append_sheet(workbook, summarySheet, 'Resumen por Área');
  }

  // Sheet 3: Statistics
  const totalItems = items.length;
  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalValue = items.reduce((sum, item) => sum + (item.value || 0) * item.quantity, 0);
  
  const conditionCounts = items.reduce((acc, item) => {
    acc[item.condition] = (acc[item.condition] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const statsData = [
    { 'Métrica': 'Total de Artículos', 'Valor': totalItems },
    { 'Métrica': 'Cantidad Total', 'Valor': totalQuantity },
    { 'Métrica': 'Valor Total', 'Valor': `$${totalValue.toFixed(2)}` },
    { 'Métrica': 'Áreas Registradas', 'Valor': areas.length },
    { 'Métrica': '', 'Valor': '' },
    { 'Métrica': 'Condición', 'Valor': 'Cantidad' },
    ...Object.entries(conditionCounts).map(([condition, count]) => ({
      'Métrica': condition,
      'Valor': count
    }))
  ];

  const statsSheet = XLSX.utils.json_to_sheet(statsData);
  
  statsSheet['!cols'] = [
    { wch: 30 },
    { wch: 20 }
  ];

  XLSX.utils.book_append_sheet(workbook, statsSheet, 'Estadísticas');

  // Sheet 4: Areas List
  const areasData = areas.map(area => ({
    'Área': area.name,
    'Descripción': area.description || '',
    'Tipo': area.isCustom ? 'Personalizada' : 'Predefinida',
    'Creada': format(new Date(area.createdAt), 'dd/MM/yyyy HH:mm')
  }));

  const areasSheet = XLSX.utils.json_to_sheet(areasData);
  
  areasSheet['!cols'] = [
    { wch: 30 },
    { wch: 40 },
    { wch: 15 },
    { wch: 18 }
  ];

  XLSX.utils.book_append_sheet(workbook, areasSheet, 'Áreas');

  // Generate file name
  const fileName = options.fileName || `inventario_icf_${format(new Date(), 'yyyyMMdd_HHmmss')}.xlsx`;

  // Write file
  XLSX.writeFile(workbook, fileName);
}

/**
 * Export area-specific inventory to Excel
 */
export function exportAreaInventoryToExcel(
  areaName: string,
  items: InventoryItem[]
) {
  const workbook = XLSX.utils.book_new();

  const inventoryData = items.map(item => ({
    'Artículo': item.name,
    'Descripción': item.description || '',
    'Cantidad': item.quantity,
    'Condición': item.condition,
    'Valor Unitario': item.value || 0,
    'Valor Total': (item.value || 0) * item.quantity,
    'Fecha de Compra': item.purchaseDate ? format(new Date(item.purchaseDate), 'dd/MM/yyyy') : '',
    'Creado': format(new Date(item.createdAt), 'dd/MM/yyyy HH:mm')
  }));

  const sheet = XLSX.utils.json_to_sheet(inventoryData);
  
  sheet['!cols'] = [
    { wch: 30 },
    { wch: 40 },
    { wch: 10 },
    { wch: 12 },
    { wch: 15 },
    { wch: 15 },
    { wch: 15 },
    { wch: 18 }
  ];

  XLSX.utils.book_append_sheet(workbook, sheet, areaName.substring(0, 31)); // Excel sheet name limit

  const fileName = `inventario_${areaName.replace(/\s+/g, '_')}_${format(new Date(), 'yyyyMMdd')}.xlsx`;
  XLSX.writeFile(workbook, fileName);
}

/**
 * Export template for bulk import
 */
export function exportInventoryTemplate() {
  const workbook = XLSX.utils.book_new();

  const templateData = [
    {
      'Artículo': 'Ejemplo: Silla',
      'Descripción': 'Silla de madera color café',
      'ID de Área': 'area-id-aqui',
      'Cantidad': 10,
      'Condición': 'GOOD',
      'Valor Unitario': 50.00,
      'Fecha de Compra': '2025-01-01'
    }
  ];

  const sheet = XLSX.utils.json_to_sheet(templateData);
  
  sheet['!cols'] = [
    { wch: 30 },
    { wch: 40 },
    { wch: 20 },
    { wch: 10 },
    { wch: 12 },
    { wch: 15 },
    { wch: 15 }
  ];

  XLSX.utils.book_append_sheet(workbook, sheet, 'Plantilla');

  // Add instructions sheet
  const instructions = [
    { 'Instrucciones': 'Complete la plantilla con los datos de su inventario' },
    { 'Instrucciones': '' },
    { 'Instrucciones': 'Condiciones válidas:' },
    { 'Instrucciones': '- EXCELLENT: Excelente' },
    { 'Instrucciones': '- GOOD: Bueno' },
    { 'Instrucciones': '- FAIR: Regular' },
    { 'Instrucciones': '- POOR: Malo' },
    { 'Instrucciones': '- DAMAGED: Dañado' },
    { 'Instrucciones': '' },
    { 'Instrucciones': 'Formato de fecha: YYYY-MM-DD (ej: 2025-01-15)' }
  ];

  const instructionsSheet = XLSX.utils.json_to_sheet(instructions);
  instructionsSheet['!cols'] = [{ wch: 60 }];
  
  XLSX.utils.book_append_sheet(workbook, instructionsSheet, 'Instrucciones');

  XLSX.writeFile(workbook, 'plantilla_inventario_icf.xlsx');
}
