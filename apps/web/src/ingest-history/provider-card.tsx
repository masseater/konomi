import { Array as Arr, Match, pipe } from "effect";
import type { ReactNode } from "react";

import { STATUS_LABELS } from "#/ingest-history/labels";
import type { ProviderState } from "#/ingest-history/routes.server";

import { CredentialForm } from "./credential-form.tsx";
import { ImportForm } from "./import-form.tsx";
import { KindTotals } from "./kind-totals.tsx";

export const ProviderCard = ({ state }: Readonly<{ state: ProviderState }>): ReactNode => {
  const { connection } = state;
  const failure = Match.value(connection).pipe(
    Match.when({ status: "unconnected" }, () => ""),
    Match.orElse(({ failure: message }) => message),
  );
  return (
    <article className="flex flex-col gap-3 rounded-lg border p-4">
      <h2 className="text-lg font-bold">{state.name}</h2>
      {Arr.isReadonlyArrayNonEmpty(state.methods) && (
        <p className="text-sm">{STATUS_LABELS[connection.status]}</p>
      )}
      {failure !== "" && <p className="text-destructive text-sm">{failure}</p>}
      <KindTotals totals={state.totals} />
      {pipe(
        state.methods,
        Arr.map((method) => (
          <CredentialForm
            key={method.id}
            provider={state.provider}
            method={method}
            redirectUri={state.redirectUri}
          />
        )),
      )}
      {pipe(
        state.imports,
        Arr.map((format) => (
          <ImportForm key={format.id} provider={state.provider} format={format} />
        )),
      )}
    </article>
  );
};
