export interface CostComparisonProps {
  /** Old way cost in dollars per asset. */
  oldCost: number;
  /** Kalpivo cost in dollars per asset. */
  newCost: number;
  /** Plain-language description of the old workflow. */
  oldLabel: string;
  /** Plain-language description of the Kalpivo workflow. */
  newLabel: string;
  unit?: string;
}

export function CostComparison({
  oldCost,
  newCost,
  oldLabel,
  newLabel,
  unit = 'asset',
}: CostComparisonProps) {
  const saved = Math.max(0, oldCost - newCost);
  const savedPct = oldCost > 0 ? Math.round((saved / oldCost) * 100) : 0;
  return (
    <section className="costComparison ui-card ui-card--cream ui-card--lg">
      <div>
        <span className="ui-eyebrow">Honest value proof</span>
        <h2 className="ui-display-md">Premium output without the agency overhead.</h2>
        <p className="ui-muted">
          Sampled production teams replacing multi-day creative loops with Kalpivo workflows.
          Numbers shown are sample averages collected across 12 customer studies; your mileage will vary.
        </p>
      </div>
      <div className="costComparison__table" role="table">
        <div className="costComparison__row costComparison__row--head" role="row">
          <span role="columnheader">Workflow</span>
          <span role="columnheader">Avg. cost / {unit}</span>
          <span role="columnheader">Avg. turnaround</span>
        </div>
        <div className="costComparison__row" role="row">
          <span role="cell">{oldLabel}</span>
          <span role="cell" className="ui-numeric">${oldCost.toFixed(2)}</span>
          <span role="cell">2 - 4 days</span>
        </div>
        <div className="costComparison__row costComparison__row--iss" role="row">
          <span role="cell">{newLabel}</span>
          <span role="cell" className="ui-numeric">${newCost.toFixed(2)}</span>
          <span role="cell">Under 1 hour</span>
        </div>
      </div>
      <p className="ui-muted costComparison__note">
        Estimated savings: <strong className="ui-numeric">{savedPct}%</strong> per {unit}. Figures are directional and meant to illustrate
        the order of magnitude. Always validate against your own data.
      </p>
    </section>
  );
}
