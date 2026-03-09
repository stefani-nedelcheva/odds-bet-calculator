import { useMemo, useState } from 'react'

const presets = [
  { label: 'Champions League', stake: '20', odds: '2.45', format: 'decimal' },
  { label: 'Tennis underdog', stake: '15', odds: '+175', format: 'american' },
  { label: 'Premier League', stake: '12.5', odds: '13/8', format: 'fractional' },
]

const oddsExamples = {
  decimal: '2.45',
  fractional: '13/8',
  american: '+175',
}

function fractionalToDecimal(value) {
  const [numerator, denominator] = value.split('/').map(Number)

  if (!numerator || !denominator) {
    return null
  }

  return numerator / denominator + 1
}

function americanToDecimal(value) {
  const american = Number(value)

  if (!Number.isFinite(american) || american === 0) {
    return null
  }

  return american > 0 ? american / 100 + 1 : 100 / Math.abs(american) + 1
}

function decimalToFractional(decimal) {
  const fractional = decimal - 1
  const denominator = 100
  const numerator = Math.round(fractional * denominator)

  if (numerator <= 0) {
    return '0/1'
  }

  const divisor = gcd(numerator, denominator)

  return `${numerator / divisor}/${denominator / divisor}`
}

function decimalToAmerican(decimal) {
  if (decimal >= 2) {
    return `+${Math.round((decimal - 1) * 100)}`
  }

  return `${Math.round(-100 / (decimal - 1))}`
}

function gcd(a, b) {
  return b === 0 ? a : gcd(b, a % b)
}

function formatCurrency(value) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(value)
}

function App() {
  const [stake, setStake] = useState('20')
  const [odds, setOdds] = useState('2.45')
  const [format, setFormat] = useState('decimal')

  const calculator = useMemo(() => {
    const stakeValue = Number(stake)
    let decimalOdds = null

    if (!Number.isFinite(stakeValue) || stakeValue <= 0) {
      return { error: 'Stake must be a number greater than 0.' }
    }

    if (format === 'decimal') {
      const parsedOdds = Number(odds)

      if (!Number.isFinite(parsedOdds) || parsedOdds <= 1) {
        return { error: 'Decimal odds must be greater than 1.00.' }
      }

      decimalOdds = parsedOdds
    }

    if (format === 'fractional') {
      decimalOdds = fractionalToDecimal(odds)

      if (!decimalOdds || decimalOdds <= 1) {
        return { error: 'Fractional odds must look like 13/8 or 5/2.' }
      }
    }

    if (format === 'american') {
      decimalOdds = americanToDecimal(odds)

      if (!decimalOdds || decimalOdds <= 1) {
        return { error: 'American odds must look like +175 or -120.' }
      }
    }

    const returnValue = stakeValue * decimalOdds
    const profitValue = returnValue - stakeValue
    const impliedProbability = 100 / decimalOdds

    return {
      decimalOdds,
      returnValue,
      profitValue,
      impliedProbability,
      american: decimalToAmerican(decimalOdds),
      fractional: decimalToFractional(decimalOdds),
    }
  }, [format, odds, stake])

  return (
    <main className="min-h-screen px-4 py-8 text-slate-100">
      <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <section className="rounded-3xl border border-white/10 bg-white/8 p-6 shadow-2xl shadow-sky-950/30 backdrop-blur xl:p-8">
          <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="mb-2 inline-flex rounded-full border border-sky-400/30 bg-sky-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-sky-200">
                React + Tailwind
              </p>
              <h1 className="text-4xl font-black tracking-tight text-white md:text-5xl">
                Bet Calculator
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300 md:text-base">
                Convert odds formats instantly and see projected return, profit, and implied probability for a potential bet.
              </p>
            </div>

            <div className="rounded-2xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-3">
              <p className="text-xs uppercase tracking-[0.2em] text-emerald-200">Live preview</p>
              <p className="mt-1 text-2xl font-bold text-white">
                {calculator.error ? '--' : formatCurrency(calculator.returnValue)}
              </p>
              <p className="text-sm text-emerald-100/80">Potential return</p>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <label className="rounded-2xl border border-white/10 bg-slate-950/35 p-4">
              <span className="mb-2 block text-sm font-medium text-slate-300">Stake</span>
              <input
                className="w-full rounded-xl border border-white/10 bg-slate-900/70 px-4 py-3 text-lg text-white outline-none transition focus:border-sky-400"
                inputMode="decimal"
                value={stake}
                onChange={(event) => setStake(event.target.value)}
                placeholder="20"
              />
            </label>

            <label className="rounded-2xl border border-white/10 bg-slate-950/35 p-4">
              <span className="mb-2 block text-sm font-medium text-slate-300">Odds format</span>
              <select
                className="w-full rounded-xl border border-white/10 bg-slate-900/70 px-4 py-3 text-lg text-white outline-none transition focus:border-sky-400"
                value={format}
                onChange={(event) => {
                  const nextFormat = event.target.value
                  setFormat(nextFormat)
                  setOdds(oddsExamples[nextFormat])
                }}
              >
                <option value="decimal">Decimal</option>
                <option value="fractional">Fractional</option>
                <option value="american">American</option>
              </select>
            </label>

            <label className="rounded-2xl border border-white/10 bg-slate-950/35 p-4">
              <span className="mb-2 block text-sm font-medium text-slate-300">Odds</span>
              <input
                className="w-full rounded-xl border border-white/10 bg-slate-900/70 px-4 py-3 text-lg text-white outline-none transition focus:border-sky-400"
                value={odds}
                onChange={(event) => setOdds(event.target.value)}
                placeholder={oddsExamples[format]}
              />
            </label>
          </div>

          <div className="mt-6 rounded-2xl border border-amber-300/15 bg-amber-300/8 p-4 text-sm text-amber-50">
            <span className="font-semibold text-amber-100">Accepted formats:</span>{' '}
            Decimal `2.45`, fractional `13/8`, American `+175` or `-120`.
          </div>

          {calculator.error ? (
            <div className="mt-6 rounded-2xl border border-rose-300/20 bg-rose-400/10 p-4 text-sm text-rose-100">
              {calculator.error}
            </div>
          ) : (
            <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <MetricCard label="Potential return" value={formatCurrency(calculator.returnValue)} />
              <MetricCard label="Potential profit" value={formatCurrency(calculator.profitValue)} />
              <MetricCard label="Implied probability" value={`${calculator.impliedProbability.toFixed(2)}%`} />
              <MetricCard label="Equivalent odds" value={`${calculator.fractional} / ${calculator.american}`} />
            </div>
          )}
        </section>

        <aside className="space-y-6">
          <section className="rounded-3xl border border-white/10 bg-slate-950/40 p-6 backdrop-blur">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-slate-400">Quick presets</p>
            <div className="mt-4 space-y-3">
              {presets.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  className="w-full rounded-2xl border border-white/10 bg-white/5 p-4 text-left transition hover:border-sky-300/50 hover:bg-sky-300/10"
                  onClick={() => {
                    setStake(preset.stake)
                    setOdds(preset.odds)
                    setFormat(preset.format)
                  }}
                >
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-semibold text-white">{preset.label}</span>
                    <span className="rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-200">
                      {preset.format}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-slate-300">
                    Stake {preset.stake} at {preset.odds}
                  </p>
                </button>
              ))}
            </div>
          </section>

          <section className="rounded-3xl border border-white/10 bg-slate-950/40 p-6 backdrop-blur">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-slate-400">How it works</p>
            <ul className="mt-4 space-y-3 text-sm leading-6 text-slate-300">
              <li>Decimal return = stake × odds</li>
              <li>Profit = total return - original stake</li>
              <li>Implied probability = 100 / decimal odds</li>
              <li>American and fractional inputs are normalized to decimal first</li>
            </ul>
          </section>
        </aside>
      </div>
    </main>
  )
}

function MetricCard({ label, value }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
      <p className="text-sm text-slate-400">{label}</p>
      <p className="mt-2 text-2xl font-bold text-white">{value}</p>
    </div>
  )
}

export default App
