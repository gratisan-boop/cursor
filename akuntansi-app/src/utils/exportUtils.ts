import { Company } from '../types';
import { formatDate, formatCurrency } from './formatters';

// Simulated PDF export - in production, use libraries like jsPDF or react-pdf
export async function exportToPDF(
  title: string,
  company: Company,
  period: string,
  content: HTMLElement | null
): Promise<void> {
  // Simulate PDF generation delay
  await new Promise(resolve => setTimeout(resolve, 1500));
  
  // In production, this would use jsPDF or similar
  // For prototype, we'll use the browser's print functionality
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    throw new Error('Popup blocked. Please allow popups for PDF export.');
  }

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>${title} - ${company.name}</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { 
          font-family: 'Segoe UI', Arial, sans-serif; 
          padding: 20mm; 
          color: #1f2937;
          font-size: 10pt;
        }
        .header { 
          display: flex; 
          justify-content: space-between; 
          align-items: flex-start;
          border-bottom: 2px solid #2563eb; 
          padding-bottom: 15px; 
          margin-bottom: 20px;
        }
        .company-info h1 { font-size: 18pt; color: #1e40af; margin-bottom: 5px; }
        .company-info p { font-size: 9pt; color: #6b7280; line-height: 1.4; }
        .report-info { text-align: right; }
        .report-info h2 { font-size: 14pt; color: #1f2937; margin-bottom: 5px; }
        .report-info p { font-size: 9pt; color: #6b7280; }
        table { 
          width: 100%; 
          border-collapse: collapse; 
          margin: 20px 0;
        }
        th { 
          background: #f3f4f6; 
          padding: 10px 8px; 
          text-align: left;
          font-weight: 600;
          border-bottom: 1px solid #e5e7eb;
        }
        td { 
          padding: 8px; 
          border-bottom: 1px solid #f3f4f6;
        }
        tr:hover { background: #f9fafb; }
        .text-right { text-align: right; }
        .text-center { text-align: center; }
        .total-row { 
          font-weight: 700; 
          background: #eff6ff !important;
          border-top: 2px solid #2563eb;
        }
        .footer { 
          position: fixed;
          bottom: 10mm;
          left: 20mm;
          right: 20mm;
          display: flex;
          justify-content: space-between;
          font-size: 8pt;
          color: #9ca3af;
          border-top: 1px solid #e5e7eb;
          padding-top: 10px;
        }
        @media print {
          body { padding: 15mm; }
          .footer { position: fixed; }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="company-info">
          <h1>${company.name}</h1>
          <p>${company.address}</p>
          <p>Telp: ${company.phone} | Email: ${company.email}</p>
          <p>NPWP: ${company.taxId}</p>
        </div>
        <div class="report-info">
          <h2>${title}</h2>
          <p>Periode: ${period}</p>
          <p>Dicetak: ${formatDate(new Date().toISOString(), 'dd MMMM yyyy, HH:mm')}</p>
        </div>
      </div>
      <div class="content">
        ${content?.innerHTML || '<p>No content available</p>'}
      </div>
      <div class="footer">
        <span>${company.name} - ${title}</span>
        <span>Halaman 1</span>
      </div>
    </body>
    </html>
  `;

  printWindow.document.write(htmlContent);
  printWindow.document.close();
  printWindow.focus();
  
  // Wait for content to load then print
  setTimeout(() => {
    printWindow.print();
  }, 500);
}

// Excel export using CSV format (compatible with Excel)
export function exportToExcel(
  title: string,
  headers: string[],
  rows: (string | number)[][],
  filename: string
): void {
  // Add BOM for UTF-8 encoding in Excel
  let csvContent = '\uFEFF';
  
  // Add title row
  csvContent += `"${title}"\n\n`;
  
  // Add headers
  csvContent += headers.map(h => `"${h}"`).join(',') + '\n';
  
  // Add data rows
  rows.forEach(row => {
    csvContent += row.map(cell => {
      if (typeof cell === 'number') {
        return cell.toString();
      }
      return `"${String(cell).replace(/"/g, '""')}"`;
    }).join(',') + '\n';
  });

  // Create and download file
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// Generate invoice PDF
export async function exportInvoicePDF(
  invoice: any,
  company: Company
): Promise<void> {
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    throw new Error('Popup blocked');
  }

  const itemsHtml = invoice.items.map((item: any) => `
    <tr>
      <td>${item.description}</td>
      <td class="text-center">${item.quantity}</td>
      <td class="text-right">${formatCurrency(item.unitPrice)}</td>
      <td class="text-center">${item.taxRate}%</td>
      <td class="text-right">${formatCurrency(item.amount)}</td>
    </tr>
  `).join('');

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>${invoice.number} - ${company.name}</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Segoe UI', Arial, sans-serif; padding: 20mm; color: #1f2937; font-size: 10pt; }
        .header { display: flex; justify-content: space-between; margin-bottom: 30px; }
        .company-info h1 { font-size: 18pt; color: #1e40af; margin-bottom: 5px; }
        .company-info p { font-size: 9pt; color: #6b7280; line-height: 1.4; }
        .invoice-info { text-align: right; }
        .invoice-info h2 { font-size: 24pt; color: #1e40af; }
        .invoice-info p { font-size: 10pt; color: #6b7280; margin-top: 5px; }
        .details { display: flex; justify-content: space-between; margin: 20px 0; padding: 15px; background: #f9fafb; border-radius: 8px; }
        .details-block h3 { font-size: 9pt; color: #6b7280; margin-bottom: 5px; text-transform: uppercase; }
        .details-block p { font-size: 10pt; color: #1f2937; }
        table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        th { background: #1e40af; color: white; padding: 12px 8px; text-align: left; font-weight: 600; }
        td { padding: 10px 8px; border-bottom: 1px solid #e5e7eb; }
        .text-right { text-align: right; }
        .text-center { text-align: center; }
        .totals { margin-left: auto; width: 300px; }
        .totals-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #e5e7eb; }
        .totals-row.grand { font-size: 14pt; font-weight: 700; border-top: 2px solid #1e40af; border-bottom: none; color: #1e40af; }
        .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #e5e7eb; font-size: 9pt; color: #6b7280; }
        .status { display: inline-block; padding: 4px 12px; border-radius: 20px; font-size: 10pt; font-weight: 600; }
        .status-posted { background: #dcfce7; color: #16a34a; }
        .status-draft { background: #fef3c7; color: #d97706; }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="company-info">
          <h1>${company.name}</h1>
          <p>${company.address}</p>
          <p>Telp: ${company.phone}</p>
          <p>Email: ${company.email}</p>
          <p>NPWP: ${company.taxId}</p>
        </div>
        <div class="invoice-info">
          <h2>${invoice.type === 'invoice' ? 'INVOICE' : 'BILL'}</h2>
          <p><strong>${invoice.number}</strong></p>
          <span class="status status-${invoice.status}">${invoice.status.toUpperCase()}</span>
        </div>
      </div>
      
      <div class="details">
        <div class="details-block">
          <h3>${invoice.type === 'invoice' ? 'Tagihan Kepada' : 'Dari'}</h3>
          <p><strong>${invoice.contactName}</strong></p>
        </div>
        <div class="details-block">
          <h3>Tanggal</h3>
          <p>${formatDate(invoice.date)}</p>
        </div>
        <div class="details-block">
          <h3>Jatuh Tempo</h3>
          <p>${formatDate(invoice.dueDate)}</p>
        </div>
      </div>

      <table>
        <thead>
          <tr>
            <th>Deskripsi</th>
            <th class="text-center">Qty</th>
            <th class="text-right">Harga Satuan</th>
            <th class="text-center">PPN</th>
            <th class="text-right">Jumlah</th>
          </tr>
        </thead>
        <tbody>
          ${itemsHtml}
        </tbody>
      </table>

      <div class="totals">
        <div class="totals-row">
          <span>Subtotal</span>
          <span>${formatCurrency(invoice.subtotal)}</span>
        </div>
        <div class="totals-row">
          <span>PPN</span>
          <span>${formatCurrency(invoice.taxAmount)}</span>
        </div>
        <div class="totals-row grand">
          <span>Total</span>
          <span>${formatCurrency(invoice.total)}</span>
        </div>
      </div>

      ${invoice.notes ? `
        <div class="footer">
          <p><strong>Catatan:</strong></p>
          <p>${invoice.notes}</p>
        </div>
      ` : ''}
    </body>
    </html>
  `;

  printWindow.document.write(html);
  printWindow.document.close();
  printWindow.focus();
  setTimeout(() => printWindow.print(), 500);
}
