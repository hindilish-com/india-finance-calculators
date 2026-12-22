# India Finance Calculators (`@hindilish-com/india-finance-calculators`)

Zero-dependency ES module implementing standard Indian personal finance formulas — built and maintained by **[Hindilish.com](https://hindilish.com)**.

Looking for ready-to-use interactive calculators in Hindi & Hinglish? Try them directly at **[hindilish.com/tools](https://hindilish.com/tools)**.

---

## Included Functions (`src/finance.mjs`)

| Function | Formula / Rule | Interactive Web Tool |
| --- | --- | --- |
| `calculateSIP(monthlyAmount, annualRatePct, years)` | Beginning-of-month SIP compounding | [SIP Calculator](https://hindilish.com/tools/sip-calculator) |
| `calculateEMI(principal, annualRatePct, tenureMonths)` | Reducing-balance loan EMI | [EMI Calculator](https://hindilish.com/tools/emi-calculator) |
| `calculateFD(principal, annualRatePct, years, compoundsPerYear = 4)` | Quarterly compounding (Indian bank default) | [FD Calculator](https://hindilish.com/tools/fd-calculator) |
| `calculateNewRegimeTaxFY2627(annualIncome, isSalaried = true)` | FY 2026–27 New Tax Regime slabs, ₹75,000 standard deduction, Section 87A rebate up to ₹12L taxable income with marginal relief, 4% cess | [Income Tax Calculator](https://hindilish.com/tools/income-tax-calculator) |
| `calculateHRAExemption({ basicSalary, hraReceived, rentPaid, isMetro })` | Section 10(13A) HRA exemption (50% metro / 40% non-metro) | [Finance Guides](https://hindilish.com/finance) |

---

## Quick Start

Requires **Node.js 18+**. No external dependencies.

```js
import {
  calculateSIP,
  calculateEMI,
  calculateFD,
  calculateNewRegimeTaxFY2627,
  calculateHRAExemption,
} from './src/finance.mjs';

console.log(calculateSIP(5000, 12, 10));
// { ..., investedAmount: 600000, estimatedReturns: 561695.38, maturityValue: 1161695.38 }

console.log(calculateEMI(1000000, 8.5, 240));
// { ..., emi: 8678.23, totalInterest: 1082775.2, totalPayment: 2082775.2 }

console.log(calculateFD(100000, 7.5, 5));
// { ..., interestEarned: 44994.8, maturityValue: 144994.8 }

console.log(calculateNewRegimeTaxFY2627(1275000, true));
// { ..., standardDeduction: 75000, taxableIncome: 1200000, rebate87A: 60000, totalTax: 0 }

console.log(
  calculateHRAExemption({
    basicSalary: 600000,
    hraReceived: 240000,
    rentPaid: 300000,
    isMetro: true,
  }),
);
// { ..., exemptHra: 240000, taxableHra: 0 }
```

### Run Unit Tests

```bash
npm test
```

---

## Hindilish MCP (Model Context Protocol) Client Example

Hindilish.com exposes a read-only Streamable HTTP MCP server for AI agents and developer workflows:

- **Endpoint:** `https://hindilish.com/mcp`
- **Server Card (SEP-1649):** `https://hindilish.com/.well-known/mcp/server-card.json`
- **Site Directory:** `https://hindilish.com/llms.txt`

Available tools:
- `search_articles` — Search published Hindi/Hinglish guides
- `list_calculators` — Discover 60+ free calculators on Hindilish.com
- `get_metal_rates` — Fetch live Indian 24K/22K gold & silver rates

Run the included example:

```bash
npm run example:mcp
```

---

## Useful Hindilish Resources

- [Live Gold Rate India](https://hindilish.com/gold-rate)
- [Live Silver Rate India](https://hindilish.com/silver-rate)
- [Banking & RBI Guides](https://hindilish.com/banking)
- [Income Tax & Finance Guides](https://hindilish.com/finance)

> **Disclaimer:** These formulas are provided for educational and estimation purposes. Surcharges above ₹50 lakh and special-rate capital gains are excluded from `calculateNewRegimeTaxFY2627`. Always verify final filings with the Income Tax Department portal or a qualified CA.

## License

MIT © 2026 [Hindilish.com](https://hindilish.com) — [contact@hindilish.com](mailto:contact@hindilish.com)
