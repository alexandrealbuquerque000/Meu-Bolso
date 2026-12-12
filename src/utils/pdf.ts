import { jsPDF } from 'jspdf';
import type { Entry } from '../types';
import {
  cleanPdfText,
  computeAnnualSummary,
  EXPENSE_CATEGORIES,
  formatBRL,
  formatShortDate,
  getMonthEntries,
  MONTH_NAMES,
} from './finance';

export interface GeneratedPdfResult {
  url: string;
  filename: string;
  titleLabel: string;
}

function triggerDownloadAndBuildResult(
  doc: jsPDF,
  filename: string,
  titleLabel: string,
  previousUrl: string | null
): GeneratedPdfResult {
  const pdfBlob = doc.output('blob');
  if (previousUrl) {
    try {
      URL.revokeObjectURL(previousUrl);
    } catch {
      // Silencioso
    }
  }
  const url = URL.createObjectURL(pdfBlob);

  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);

  return { url, filename, titleLabel };
}

export function generateMonthlyPDFReport(
  entries: Entry[],
  year: number,
  month: number,
  previousUrl: string | null
): GeneratedPdfResult {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const monthName = MONTH_NAMES[month - 1];
  const items = getMonthEntries(entries, year, month).slice().reverse();

  let income = 0;
  let regularExp = 0;
  let invested = 0;
  items.forEach((i) => {
    if (i.type === 'income') income += i.amount;
    else if (i.category === 'investimentos') invested += i.amount;
    else regularExp += i.amount;
  });
  const balance = income - regularExp - invested;

  doc.setFillColor(16, 185, 129);
  doc.rect(0, 0, 210, 30, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text(`Meu Bolso - Relatorio de ${cleanPdfText(monthName)} ${year}`, 14, 14);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(
    `Gerado em ${new Date().toLocaleDateString('pt-BR')} - Controle Simples de Salario e Gastos`,
    14,
    22
  );

  const cards: Array<{ label: string; val: string; color: [number, number, number] }> = [
    { label: 'ENTROU', val: formatBRL(income, false, true), color: [16, 185, 129] },
    { label: 'GASTOS', val: formatBRL(regularExp, false, true), color: [225, 29, 72] },
    { label: 'INVESTIDO', val: formatBRL(invested, false, true), color: [6, 182, 212] },
    {
      label: 'SOBROU',
      val: formatBRL(balance, false, true),
      color: balance < 0 ? [225, 29, 72] : [2, 132, 199],
    },
  ];

  cards.forEach((c, idx) => {
    const x = 14 + idx * 46.5;
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(x, 36, 43.5, 22, 3, 3, 'FD');
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(100, 116, 139);
    doc.text(c.label, x + 3, 43);
    doc.setFontSize(10.5);
    doc.setTextColor(...c.color);
    doc.text(c.val, x + 3, 52);
  });

  let y = 68;
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('Divisao por Categoria no Mes', 14, y);
  y += 6;

  const catTotals: Record<string, number> = {};
  items
    .filter((i) => i.type === 'expense')
    .forEach((i) => {
      const k = i.category || 'outros';
      catTotals[k] = (catTotals[k] || 0) + i.amount;
    });

  const activeCats = EXPENSE_CATEGORIES.filter((c) => (catTotals[c.id] || 0) > 0);
  if (activeCats.length === 0) {
    doc.setFontSize(9.5);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 116, 139);
    doc.text('Nenhum gasto ou investimento registrado neste mes.', 14, y + 4);
    y += 12;
  } else {
    activeCats.forEach((cat) => {
      doc.setFontSize(9.5);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(51, 65, 85);
      doc.text(`• ${cleanPdfText(cat.name)}`, 16, y + 4);
      doc.setFont('helvetica', 'bold');
      doc.text(formatBRL(catTotals[cat.id], false, true), 110, y + 4);
      y += 6;
    });
    y += 6;
  }

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('Lista Completa de Anotacoes', 14, y);
  y += 5;

  doc.setFillColor(241, 245, 249);
  doc.rect(14, y, 182, 8, 'F');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text('DATA', 16, y + 5.5);
  doc.text('DESCRICAO', 34, y + 5.5);
  doc.text('TIPO / CATEGORIA', 112, y + 5.5);
  doc.text('VALOR', 193, y + 5.5, { align: 'right' });
  y += 11;

  if (items.length === 0) {
    doc.setFont('helvetica', 'normal');
    doc.text('Nenhuma anotacao registrada neste mes.', 16, y + 4);
  } else {
    items.forEach((item) => {
      if (y > 275) {
        doc.addPage();
        y = 20;
      }
      const isInc = item.type === 'income';
      const catObj = isInc
        ? { name: 'Entrada / Salario' }
        : EXPENSE_CATEGORIES.find((c) => c.id === item.category) || { name: 'Outros' };

      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(51, 65, 85);
      doc.text(formatShortDate(item.date), 16, y);
      doc.text(cleanPdfText(item.description).slice(0, 42), 34, y);
      doc.text(cleanPdfText(catObj.name), 112, y);

      doc.setFont('helvetica', 'bold');
      if (isInc) doc.setTextColor(16, 185, 129);
      else if (item.category === 'investimentos') doc.setTextColor(6, 182, 212);
      else doc.setTextColor(225, 29, 72);

      const prefix = isInc ? '+ ' : '- ';
      doc.text(prefix + formatBRL(item.amount, false, true), 193, y, { align: 'right' });

      doc.setDrawColor(241, 245, 249);
      doc.line(14, y + 2.5, 196, y + 2.5);
      y += 7.5;
    });
  }

  return triggerDownloadAndBuildResult(
    doc,
    `Meu-Bolso-Mensal-${monthName}-${year}.pdf`,
    `Relatório de ${monthName} ${year}`,
    previousUrl
  );
}

export function generateAnnualPDFReport(
  entries: Entry[],
  year: number,
  previousUrl: string | null
): GeneratedPdfResult {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const { totalInc, totalExp, totalInv, yearBalance, byMonth, catTotals } = computeAnnualSummary(
    entries,
    year
  );

  doc.setFillColor(79, 70, 229);
  doc.rect(0, 0, 210, 30, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text(`Meu Bolso - Relatorio Anual ${year}`, 14, 14);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(
    `Balanco Consolidado de Janeiro a Dezembro de ${year} - Gerado em ${new Date().toLocaleDateString('pt-BR')}`,
    14,
    22
  );

  const cards: Array<{ label: string; val: string; color: [number, number, number] }> = [
    { label: 'ENTROU NO ANO', val: formatBRL(totalInc, false, true), color: [16, 185, 129] },
    { label: 'GASTOS NO ANO', val: formatBRL(totalExp, false, true), color: [225, 29, 72] },
    { label: 'INVESTIDO NO ANO', val: formatBRL(totalInv, false, true), color: [6, 182, 212] },
    {
      label: 'SOBROU NO ANO',
      val: formatBRL(yearBalance, false, true),
      color: yearBalance < 0 ? [225, 29, 72] : [2, 132, 199],
    },
  ];

  cards.forEach((c, idx) => {
    const x = 14 + idx * 46.5;
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(x, 36, 43.5, 22, 3, 3, 'FD');
    doc.setFontSize(7.5);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(100, 116, 139);
    doc.text(c.label, x + 3, 43);
    doc.setFontSize(10);
    doc.setTextColor(...c.color);
    doc.text(c.val, x + 3, 52);
  });

  let y = 68;
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text(`Resumo Mes a Mes (${year})`, 14, y);
  y += 5;

  doc.setFillColor(241, 245, 249);
  doc.rect(14, y, 182, 8, 'F');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text('MES', 16, y + 5.5);
  doc.text('ENTROU', 60, y + 5.5);
  doc.text('GASTOS', 98, y + 5.5);
  doc.text('INVESTIDO', 136, y + 5.5);
  doc.text('SOBROU', 193, y + 5.5, { align: 'right' });
  y += 11;

  byMonth.forEach((m) => {
    const sobra = m.income - m.expense - m.invested;
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 41, 59);
    doc.text(cleanPdfText(m.name), 16, y);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(16, 185, 129);
    doc.text(formatBRL(m.income, false, true), 60, y);

    doc.setTextColor(225, 29, 72);
    doc.text(formatBRL(m.expense, false, true), 98, y);

    doc.setTextColor(6, 182, 212);
    doc.text(formatBRL(m.invested, false, true), 136, y);

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(sobra < 0 ? 225 : 15, sobra < 0 ? 29 : 23, sobra < 0 ? 72 : 42);
    doc.text(formatBRL(sobra, false, true), 193, y, { align: 'right' });

    doc.setDrawColor(241, 245, 249);
    doc.line(14, y + 2.5, 196, y + 2.5);
    y += 7.5;
  });

  y += 8;
  if (y > 240) {
    doc.addPage();
    y = 20;
  }

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text(`Total por Categoria no Ano (${year})`, 14, y);
  y += 7;

  const activeYearCats = EXPENSE_CATEGORIES.filter((c) => (catTotals[c.id] || 0) > 0);
  if (activeYearCats.length === 0) {
    doc.setFontSize(9.5);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 116, 139);
    doc.text('Nenhum gasto ou investimento registrado neste ano.', 14, y);
  } else {
    activeYearCats.forEach((cat) => {
      doc.setFontSize(9.5);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(51, 65, 85);
      doc.text(`• ${cleanPdfText(cat.name)}`, 16, y);
      doc.setFont('helvetica', 'bold');
      doc.text(formatBRL(catTotals[cat.id], false, true), 115, y);
      y += 6.5;
    });
  }

  return triggerDownloadAndBuildResult(
    doc,
    `Meu-Bolso-Anual-${year}.pdf`,
    `Relatório Anual ${year}`,
    previousUrl
  );
}
