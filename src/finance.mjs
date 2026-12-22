/**
 * Zero-dependency Indian personal finance formulas.
 * Maintained by Hindilish.com — https://hindilish.com/tools
 */

const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

function assertFiniteNonNegative(value, name) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    throw new RangeError(`${name} must be a finite non-negative number`);
  }
}

/**
 * Monthly SIP (Systematic Investment Plan) future value assuming beginning-of-month installments.
 * Formula: FV = P * [((1 + r)^n - 1) / r] * (1 + r)
 *
 * @param {number} monthlyAmount - Monthly investment in INR (₹)
 * @param {number} annualRatePct - Expected annual return in percent (e.g. 12 for 12%)
 * @param {number} years - Investment duration in years
 */
export function calculateSIP(monthlyAmount, annualRatePct, years) {
  assertFiniteNonNegative(monthlyAmount, 'monthlyAmount');
  assertFiniteNonNegative(annualRatePct, 'annualRatePct');
  assertFiniteNonNegative(years, 'years');

  const months = Math.round(years * 12);
  const investedAmount = round2(monthlyAmount * months);

  if (months === 0 || monthlyAmount === 0) {
    return {
      monthlyAmount,
      annualRatePct,
      years,
      months,
      investedAmount,
      estimatedReturns: 0,
      maturityValue: investedAmount,
    };
  }

  const r = annualRatePct / 100 / 12;
  const maturityValue =
    r === 0
      ? investedAmount
      : round2(monthlyAmount * (((Math.pow(1 + r, months) - 1) / r) * (1 + r)));

  return {
    monthlyAmount,
    annualRatePct,
    years,
    months,
    investedAmount,
    estimatedReturns: round2(maturityValue - investedAmount),
    maturityValue,
  };
}

/**
 * Reducing-balance loan EMI calculator.
 * Formula: EMI = P * r * (1 + r)^n / ((1 + r)^n - 1)
 *
 * @param {number} principal - Loan principal in INR (₹)
 * @param {number} annualRatePct - Annual interest rate in percent
 * @param {number} tenureMonths - Loan tenure in months
 */
export function calculateEMI(principal, annualRatePct, tenureMonths) {
  assertFiniteNonNegative(principal, 'principal');
  assertFiniteNonNegative(annualRatePct, 'annualRatePct');
  if (!Number.isFinite(tenureMonths) || tenureMonths <= 0) {
    throw new RangeError('tenureMonths must be a positive number');
  }

  const months = Math.round(tenureMonths);
  const r = annualRatePct / 100 / 12;

  const emi =
    r === 0
      ? round2(principal / months)
      : round2((principal * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1));

  const totalPayment = round2(emi * months);
  const totalInterest = round2(totalPayment - principal);

  return {
    principal,
    annualRatePct,
    tenureMonths: months,
    emi,
    totalInterest,
    totalPayment,
  };
}

/**
 * Fixed Deposit (FD) compound interest calculator (Indian banks default to quarterly compounding).
 * Formula: A = P * (1 + r / k)^(k * t)
 *
 * @param {number} principal - Deposit principal in INR (₹)
 * @param {number} annualRatePct - Annual interest rate in percent
 * @param {number} years - Deposit duration in years
 * @param {number} [compoundsPerYear=4] - Compounding frequency per year (4 = quarterly, 1 = annual, 12 = monthly)
 */
export function calculateFD(principal, annualRatePct, years, compoundsPerYear = 4) {
  assertFiniteNonNegative(principal, 'principal');
  assertFiniteNonNegative(annualRatePct, 'annualRatePct');
  assertFiniteNonNegative(years, 'years');
  if (!Number.isFinite(compoundsPerYear) || compoundsPerYear <= 0) {
    throw new RangeError('compoundsPerYear must be a positive number');
  }

  const r = annualRatePct / 100;
  const maturityValue = round2(principal * Math.pow(1 + r / compoundsPerYear, compoundsPerYear * years));

  return {
    principal,
    annualRatePct,
    years,
    compoundsPerYear,
    interestEarned: round2(maturityValue - principal),
    maturityValue,
  };
}

/**
 * India New Tax Regime calculator for FY 2026-27 (AY 2027-28).
 *
 * Slabs:
 * - ₹0 – ₹4,00,000: 0%
 * - ₹4,00,001 – ₹8,00,000: 5%
 * - ₹8,00,001 – ₹12,00,000: 10%
 * - ₹12,00,001 – ₹16,00,000: 15%
 * - ₹16,00,001 – ₹20,00,000: 20%
 * - ₹20,00,001 – ₹24,00,000: 25%
 * - Above ₹24,00,000: 30%
 *
 * Includes ₹75,000 standard deduction (when isSalaried = true),
 * Section 87A rebate up to ₹12,00,000 taxable income with marginal relief,
 * and 4% Health & Education Cess. (Surcharge above ₹50L is not included.)
 *
 * @param {number} annualIncome - Gross annual income in INR (₹)
 * @param {boolean} [isSalaried=true] - Whether the taxpayer is eligible for the ₹75,000 standard deduction
 */
export function calculateNewRegimeTaxFY2627(annualIncome, isSalaried = true) {
  assertFiniteNonNegative(annualIncome, 'annualIncome');

  const standardDeduction = isSalaried ? Math.min(75000, annualIncome) : 0;
  const taxableIncome = Math.max(0, round2(annualIncome - standardDeduction));

  const slabs = [
    { upto: 400000, rate: 0.0 },
    { upto: 800000, rate: 0.05 },
    { upto: 1200000, rate: 0.1 },
    { upto: 1600000, rate: 0.15 },
    { upto: 2000000, rate: 0.2 },
    { upto: 2400000, rate: 0.25 },
    { upto: Infinity, rate: 0.3 },
  ];

  let prevLimit = 0;
  let slabTax = 0;
  const breakdown = [];

  for (const slab of slabs) {
    if (taxableIncome <= prevLimit) break;
    const taxableSlice = Math.min(taxableIncome, slab.upto) - prevLimit;
    const sliceTax = round2(taxableSlice * slab.rate);
    breakdown.push({
      from: prevLimit,
      to: Number.isFinite(slab.upto) ? slab.upto : null,
      ratePct: slab.rate * 100,
      taxableSlice,
      tax: sliceTax,
    });
    slabTax += sliceTax;
    prevLimit = slab.upto;
  }

  slabTax = round2(slabTax);

  let rebate87A = 0;
  let marginalRelief = 0;
  let taxBeforeCess = slabTax;

  if (taxableIncome <= 1200000) {
    rebate87A = slabTax;
    taxBeforeCess = 0;
  } else {
    const excessOver12L = round2(taxableIncome - 1200000);
    if (slabTax > excessOver12L) {
      marginalRelief = round2(slabTax - excessOver12L);
      taxBeforeCess = excessOver12L;
    }
  }

  const cess = round2(taxBeforeCess * 0.04);
  const totalTax = round2(taxBeforeCess + cess);

  return {
    annualIncome,
    isSalaried,
    standardDeduction,
    taxableIncome,
    slabTax,
    rebate87A,
    marginalRelief,
    taxBeforeCess,
    cess,
    totalTax,
    effectiveTaxRatePct: annualIncome > 0 ? round2((totalTax / annualIncome) * 100) : 0,
    breakdown,
  };
}

/**
 * House Rent Allowance (HRA) exemption under Section 10(13A) (Old Tax Regime).
 * Exempt HRA = minimum of:
 * 1) Actual HRA received
 * 2) Rent paid minus 10% of basic salary (floored at 0)
 * 3) 50% of basic salary (metro: Delhi, Mumbai, Kolkata, Chennai) or 40% (non-metro)
 *
 * @param {object} params
 * @param {number} params.basicSalary - Annual (or monthly) basic salary + DA forming part of retirement benefits
 * @param {number} params.hraReceived - HRA received for the same period
 * @param {number} params.rentPaid - Rent paid for the same period
 * @param {boolean} [params.isMetro=false] - True for Delhi, Mumbai, Kolkata, or Chennai
 */
export function calculateHRAExemption({ basicSalary, hraReceived, rentPaid, isMetro = false }) {
  assertFiniteNonNegative(basicSalary, 'basicSalary');
  assertFiniteNonNegative(hraReceived, 'hraReceived');
  assertFiniteNonNegative(rentPaid, 'rentPaid');

  const actualHra = round2(hraReceived);
  const rentMinusTenPctBasic = round2(Math.max(0, rentPaid - 0.1 * basicSalary));
  const salaryLimitPct = isMetro ? 0.5 : 0.4;
  const salaryLimit = round2(salaryLimitPct * basicSalary);

  const exemptHra = round2(Math.min(actualHra, rentMinusTenPctBasic, salaryLimit));
  const taxableHra = round2(Math.max(0, actualHra - exemptHra));

  return {
    basicSalary,
    hraReceived: actualHra,
    rentPaid,
    isMetro,
    limits: {
      actualHra,
      rentMinusTenPctBasic,
      salaryLimit,
    },
    exemptHra,
    taxableHra,
  };
}
