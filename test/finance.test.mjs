import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateSIP,
  calculateEMI,
  calculateFD,
  calculateNewRegimeTaxFY2627,
  calculateHRAExemption,
} from '../src/finance.mjs';

test('calculateSIP computes expected maturity for ₹5,000/mo at 12% for 10 years', () => {
  const res = calculateSIP(5000, 12, 10);
  assert.equal(res.months, 120);
  assert.equal(res.investedAmount, 600000);
  assert.ok(Math.abs(res.maturityValue - 1161695.38) < 1, `Unexpected maturity: ${res.maturityValue}`);
  assert.equal(res.estimatedReturns, Math.round((res.maturityValue - res.investedAmount) * 100) / 100);
});

test('calculateSIP handles 0% return', () => {
  const res = calculateSIP(2500, 0, 2);
  assert.equal(res.investedAmount, 60000);
  assert.equal(res.maturityValue, 60000);
  assert.equal(res.estimatedReturns, 0);
});

test('calculateEMI computes expected reducing-balance EMI', () => {
  const res = calculateEMI(1000000, 8.5, 240);
  assert.ok(Math.abs(res.emi - 8678.23) < 0.05, `Unexpected EMI: ${res.emi}`);
  assert.equal(res.totalPayment, Math.round(res.emi * 240 * 100) / 100);
  assert.ok(res.totalInterest > 1000000);
});

test('calculateEMI handles 0% interest', () => {
  const res = calculateEMI(120000, 0, 12);
  assert.equal(res.emi, 10000);
  assert.equal(res.totalInterest, 0);
});

test('calculateFD uses quarterly compounding by default', () => {
  const res = calculateFD(100000, 7.5, 5);
  assert.equal(res.compoundsPerYear, 4);
  assert.ok(Math.abs(res.maturityValue - 144994.8) < 0.5, `Unexpected FD maturity: ${res.maturityValue}`);
});

test('calculateNewRegimeTaxFY2627 applies ₹75k std deduction and 87A rebate up to ₹12L taxable', () => {
  const res = calculateNewRegimeTaxFY2627(1275000, true);
  assert.equal(res.standardDeduction, 75000);
  assert.equal(res.taxableIncome, 1200000);
  assert.equal(res.slabTax, 60000);
  assert.equal(res.rebate87A, 60000);
  assert.equal(res.totalTax, 0);
});

test('calculateNewRegimeTaxFY2627 applies Section 87A marginal relief just above ₹12L taxable', () => {
  const res = calculateNewRegimeTaxFY2627(1285000, true);
  assert.equal(res.taxableIncome, 1210000);
  assert.equal(res.slabTax, 61500);
  assert.equal(res.marginalRelief, 51500);
  assert.equal(res.taxBeforeCess, 10000);
  assert.equal(res.cess, 400);
  assert.equal(res.totalTax, 10400);
});

test('calculateNewRegimeTaxFY2627 computes tax for ₹25L non-salaried income', () => {
  const res = calculateNewRegimeTaxFY2627(2500000, false);
  // 0-4L: 0, 4-8L: 20k, 8-12L: 40k, 12-16L: 60k, 16-20L: 80k, 20-24L: 100k, 24-25L: 30k => 3,30,000
  assert.equal(res.slabTax, 330000);
  assert.equal(res.cess, 13200);
  assert.equal(res.totalTax, 343200);
});

test('calculateHRAExemption applies metro (50%) and non-metro (40%) limits', () => {
  const metro = calculateHRAExemption({
    basicSalary: 600000,
    hraReceived: 240000,
    rentPaid: 300000,
    isMetro: true,
  });
  // min(240000, 300000 - 60000 = 240000, 300000) = 240000
  assert.equal(metro.exemptHra, 240000);
  assert.equal(metro.taxableHra, 0);

  const nonMetro = calculateHRAExemption({
    basicSalary: 600000,
    hraReceived: 300000,
    rentPaid: 360000,
    isMetro: false,
  });
  // min(300000, 360000 - 60000 = 300000, 240000) = 240000
  assert.equal(nonMetro.exemptHra, 240000);
  assert.equal(nonMetro.taxableHra, 60000);
});
