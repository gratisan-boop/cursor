import { jsPDF } from "jspdf";
import * as XLSX from "xlsx";
import { formatDateTime } from "./utils";

type PdfTable = {
  companyName: string;
  logoText: string;
  title: string;
  periodLabel: string;
  generatedAtISO: string;
  columns: string[];
  rows: Array<Array<string | number>>;
  footerNote?: string;
  fileName: string;
};

export function exportPdfTable(input: PdfTable): void {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const marginX = 14;
  const headerH = 30;
  const footerH = 12;
  const tableTopY = 10 + headerH;
  const usableH = pageH - tableTopY - footerH;
  const rowH = 7;
  const headH = 8;

  const tableW = pageW - marginX * 2;
  const colCount = Math.max(1, input.columns.length);
  const colW = new Array(colCount).fill(tableW / colCount) as number[];

  const fitText = (txt: string, maxW: number): string => {
    const s = String(txt ?? "");
    if (doc.getTextWidth(s) <= maxW) return s;
    let out = s;
    while (out.length > 0 && doc.getTextWidth(out + "…") > maxW) {
      out = out.slice(0, -1);
    }
    return out.length ? out + "…" : "";
  };

  const drawHeader = () => {
    // Header block
    doc.setFillColor(124, 92, 255);
    doc.roundedRect(marginX, 10, 14, 14, 3, 3, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(9);
    doc.text(input.logoText.slice(0, 3).toUpperCase(), marginX + 7, 18, {
      align: "center"
    });

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(12);
    doc.text(input.companyName, marginX + 18, 16);
    doc.setFontSize(9);
    doc.setTextColor(220, 226, 235);
    doc.text(`Periode: ${input.periodLabel}`, marginX + 18, 21);

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(14);
    doc.text(input.title, marginX, 10 + headerH);

    doc.setTextColor(220, 226, 235);
    doc.setFontSize(9);
    doc.text(`Dibuat: ${formatDateTime(input.generatedAtISO)}`, pageW - marginX, 10 + headerH, {
      align: "right"
    });
  };

  const drawFooter = (pageNum: number, totalPages: number) => {
    const y = pageH - 10;
    doc.setFontSize(8);
    doc.setTextColor(130, 130, 130);
    doc.text(`Halaman ${pageNum} / ${totalPages}`, marginX, y);
    doc.text(formatDateTime(input.generatedAtISO), pageW - marginX, y, {
      align: "right"
    });
    if (input.footerNote) {
      doc.setTextColor(150, 150, 150);
      doc.text(input.footerNote, pageW / 2, y, { align: "center" });
    }
  };

  const rowsPerPage = Math.max(1, Math.floor((usableH - headH) / rowH));
  const totalPages = Math.max(1, Math.ceil(input.rows.length / rowsPerPage));

  for (let page = 1; page <= totalPages; page++) {
    if (page > 1) doc.addPage();
    drawHeader();

    // Table header
    let x = marginX;
    let y = tableTopY;
    doc.setFillColor(24, 33, 52);
    doc.rect(marginX, y, tableW, headH, "F");
    doc.setFontSize(9);
    doc.setTextColor(255, 255, 255);
    for (let c = 0; c < colCount; c++) {
      const w = colW[c];
      const txt = fitText(input.columns[c] ?? "", w - 3);
      doc.text(txt, x + 1.5, y + 5.6);
      x += w;
    }
    y += headH;

    const start = (page - 1) * rowsPerPage;
    const chunk = input.rows.slice(start, start + rowsPerPage);

    // Table body
    for (let r = 0; r < chunk.length; r++) {
      const row = chunk[r] ?? [];
      const isAlt = r % 2 === 1;
      doc.setFillColor(isAlt ? 245 : 255, isAlt ? 246 : 255, isAlt ? 248 : 255);
      doc.rect(marginX, y, tableW, rowH, "F");
      doc.setDrawColor(215, 215, 215);
      doc.setLineWidth(0.1);
      doc.line(marginX, y + rowH, marginX + tableW, y + rowH);

      doc.setFontSize(9);
      doc.setTextColor(18, 18, 18);
      x = marginX;
      for (let c = 0; c < colCount; c++) {
        const w = colW[c];
        const cell = row[c] ?? "";
        const txt = fitText(String(cell), w - 3);
        doc.text(txt, x + 1.5, y + 5.1);
        x += w;
      }
      y += rowH;
    }

    // Outer border
    doc.setDrawColor(210, 210, 210);
    doc.setLineWidth(0.2);
    doc.rect(marginX, tableTopY, tableW, headH + chunk.length * rowH);

    drawFooter(page, totalPages);
  }

  doc.save(input.fileName);
}

type ExcelTable = {
  sheetName: string;
  fileName: string;
  columns: string[];
  rows: Array<Array<string | number>>;
};

export function exportExcelTable(input: ExcelTable): void {
  const ws = XLSX.utils.aoa_to_sheet([input.columns, ...input.rows]);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, input.sheetName);
  XLSX.writeFile(wb, input.fileName);
}

