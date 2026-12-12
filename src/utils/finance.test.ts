import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addMonthsToIsoDate,
  advanceInstallments,
  cleanPdfText,
  computeAnnualSummary,
  computeCategoryBreakdown,
  computeMonthMetrics,
  createDemoEntries,
  createFixedCopiesFromPreviousMonth,
  createNewEntries,
  filterMonthEntries,
  formatCurrencyInputFromDigits,
  parseCurrencyString,
} from './finance';

test('currency parsing and ATM-style input formatting', () => {
  assert.equal(formatCurrencyInputFromDigits('12345'), '123,45');
  assert.equal(formatCurrencyInputFromDigits(''), '');
  assert.equal(parseCurrencyString('1.234,56'), 1234.56);
  assert.equal(parseCurrencyString(''), 0);
});

test('addMonthsToIsoDate handles year rollover and month-end clamping', () => {
  assert.equal(addMonthsToIsoDate('2026-01-31', 1), '2026-02-28');
  assert.equal(addMonthsToIsoDate('2024-01-31', 1), '2024-02-29');
  assert.equal(addMonthsToIsoDate('2026-11-15', 2), '2027-01-15');
  assert.equal(addMonthsToIsoDate('2026-01-15', -1), '2025-12-15');
});

test('createNewEntries splits total purchase across months and adjusts last installment cents', () => {
  const entries = createNewEntries({
    type: 'expense',
    typedAmount: 100,
    description: 'Liquidificador',
    category: 'casa',
    paymentMethod: 'credit',
    date: '2026-11-10',
    paid: false,
    fixed: false,
    installmentCount: 3,
    installmentAmountMode: 'total',
  });

  assert.equal(entries.length, 3);
  assert.equal(entries[0].amount, 33.33);
  assert.equal(entries[1].amount, 33.33);
  assert.equal(entries[2].amount, 33.34);
  assert.equal(entries[0].date, '2026-11-10');
  assert.equal(entries[1].date, '2026-12-10');
  assert.equal(entries[2].date, '2027-01-10');
  assert.equal(entries[0].installmentGroupId, entries[2].installmentGroupId);
  assert.equal(entries[0].installmentCurrent, 1);
  assert.equal(entries[2].installmentCurrent, 3);
  assert.equal(entries[2].installmentTotal, 3);
});

test('createNewEntries in single-installment amount mode uses exact amount per installment', () => {
  const entries = createNewEntries({
    type: 'expense',
    typedAmount: 150,
    description: 'Fone Bluetooth',
    category: 'outros',
    paymentMethod: 'credit',
    date: '2026-10-05',
    paid: true,
    fixed: false,
    installmentCount: 2,
    installmentAmountMode: 'single',
  });

  assert.equal(entries.length, 2);
  assert.equal(entries[0].amount, 150);
  assert.equal(entries[1].amount, 150);
  assert.equal(entries[0].paid, true);
  assert.equal(entries[1].paid, false);
});

test('computeMonthMetrics separates investments from regular expenses and calculates credit totals', () => {
  const demo = createDemoEntries(2026, 11);
  const metrics = computeMonthMetrics(demo, 2026, 11);

  assert.equal(metrics.totalIncome, 3750);
  assert.equal(metrics.monthInvested, 350);
  assert.equal(Math.round(metrics.regularExpense * 100) / 100, 2290.8);
  assert.equal(Math.round(metrics.totalOutflow * 100) / 100, 2640.8);
  assert.equal(Math.round(metrics.balance * 100) / 100, 1109.2);
  assert.equal(metrics.creditMonthTotal, 305);
  assert.equal(metrics.creditMonthPendingCount, 2);
  assert.equal(metrics.futureCreditTotal, 440);
  assert.equal(metrics.investPct, 9);
});

test('advanceInstallments moves future installments to current month and tags description', () => {
  const demo = createDemoEntries(2026, 11);
  const { updatedEntries, movedCount } = advanceInstallments(
    demo,
    'demo_grp_tv',
    2026,
    11,
    1,
    new Date('2026-11-20T12:00:00')
  );

  assert.equal(movedCount, 1);
  const novItems = updatedEntries.filter((e) => e.date.startsWith('2026-11') && e.installmentGroupId === 'demo_grp_tv');
  assert.equal(novItems.length, 2);
  assert.ok(novItems.some((e) => e.description.includes('(Adiantada)')));
  const metricsAfter = computeMonthMetrics(updatedEntries, 2026, 11);
  assert.equal(metricsAfter.futureCreditTotal, 220);
});

test('createFixedCopiesFromPreviousMonth copies fixed income as paid and fixed expense as pending', () => {
  const entries = createDemoEntries(2026, 12);
  const copies = createFixedCopiesFromPreviousMonth(entries, 2027, 1);

  assert.equal(copies.length, 5);
  const salaryCopy = copies.find((c) => c.type === 'income');
  assert.equal(salaryCopy?.paid, true);
  assert.equal(salaryCopy?.date, '2027-01-05');

  const rentCopy = copies.find((c) => c.description === 'Aluguel da Casa');
  assert.equal(rentCopy?.paid, false);
  assert.equal(rentCopy?.date, '2027-01-08');
});

test('filterMonthEntries and computeCategoryBreakdown work correctly', () => {
  const demo = createDemoEntries(2026, 11);
  const nov = demo.filter((e) => e.date.startsWith('2026-11'));
  assert.equal(filterMonthEntries(nov, 'credit', '').length, 2);
  assert.equal(filterMonthEntries(nov, 'investimentos', '').length, 1);
  assert.equal(filterMonthEntries(nov, 'expense', 'aluguel').length, 1);

  const metrics = computeMonthMetrics(demo, 2026, 11);
  const breakdown = computeCategoryBreakdown(nov, metrics.totalOutflow);
  assert.ok(breakdown.length > 0);
  assert.equal(breakdown[0].id, 'casa');
});

test('computeAnnualSummary aggregates 12 months accurately', () => {
  const demo = createDemoEntries(2026, 11);
  const annual = computeAnnualSummary(demo, 2026);
  assert.equal(annual.totalInc, 3750);
  assert.equal(annual.totalInv, 350);
  assert.equal(annual.totalCredit, 525); // 305 in Nov + 220 in Dec
  assert.equal(annual.byMonth[10].income, 3750);
  assert.equal(annual.byMonth[11].credit, 220);
});

test('cleanPdfText strips emojis and normalizes whitespace', () => {
  assert.equal(cleanPdfText('🏠 Casa e Contas  '), 'Casa e Contas');
});
