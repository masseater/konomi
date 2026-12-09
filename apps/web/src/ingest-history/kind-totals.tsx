import { Array as Arr, pipe } from "effect";
import type { ReactNode } from "react";

import type { SignalKind } from "#/config";
import { SIGNAL_LABELS } from "#/ingest-history/labels";

export const KindTotals = ({
  totals,
}: Readonly<{ totals: readonly Readonly<{ kind: SignalKind; signals: number }>[] }>): ReactNode => (
  <ul className="flex gap-3 text-sm">
    {pipe(
      totals,
      Arr.map(({ kind, signals }) => (
        <li key={kind}>
          {SIGNAL_LABELS[kind]} {signals}
        </li>
      )),
    )}
  </ul>
);
