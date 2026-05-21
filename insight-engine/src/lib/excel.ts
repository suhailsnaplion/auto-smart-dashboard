/**
 * Client-side Excel export utility using SheetJS (xlsx).
 * Usage:
 *   downloadExcel([{ Month: "2026-01", Leads: 1234 }, ...], "leads-growth.xlsx")
 *   downloadExcel(rows, "file.xlsx", { sheetName: "Sheet1" })
 */

import * as XLSX from "xlsx";

export interface ExcelOptions {
  sheetName?: string;
}

/**
 * Download an array of objects as an Excel file.
 * Keys of the first object become column headers.
 */
export function downloadExcel(
  data: Record<string, unknown>[],
  filename: string,
  options: ExcelOptions = {}
): void {
  if (!data || data.length === 0) return;

  const sheetName = options.sheetName ?? "Data";
  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName.slice(0, 31)); // Excel sheet name max 31 chars
  XLSX.writeFile(wb, filename.endsWith(".xlsx") ? filename : `${filename}.xlsx`);
}

/**
 * Download with custom headers (array of [key, label] tuples).
 * Allows renaming columns in the output.
 */
export function downloadExcelMapped(
  data: Record<string, unknown>[],
  columnMap: [string, string][], // [fieldKey, displayLabel]
  filename: string,
  options: ExcelOptions = {}
): void {
  if (!data || data.length === 0) return;

  const rows = data.map((row) => {
    const mapped: Record<string, unknown> = {};
    for (const [key, label] of columnMap) {
      mapped[label] = row[key] ?? "";
    }
    return mapped;
  });

  downloadExcel(rows, filename, options);
}
