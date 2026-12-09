import { Array as Arr, Effect, Option, pipe } from "effect";

import type { ProviderId } from "#/shared/config";
import { ImportRejected } from "#/shared/providers";
import type { ImportFormat, ImportRow } from "#/shared/providers";
import { PROVIDERS } from "#/shared/providers/index.server";
import { recordObservations } from "#/shared/signal/index.server";

/** @hime5 web.ingest-history.import.import-request */
export type ImportRequest = Readonly<{
  provider: ProviderId;
  format: string;
  rows: readonly ImportRow[];
  fields: Readonly<Record<string, string>>;
}>;

export const importRows = ({
  provider,
  format,
  rows,
  fields,
}: ImportRequest): Effect.Effect<number, ImportRejected> =>
  pipe(
    Option.fromUndefinedOr(PROVIDERS[provider].imports),
    Option.getOrElse((): readonly ImportFormat[] => []),
    Arr.findFirst(({ id }) => id === format),
    Effect.fromOption,
    Effect.mapError(() => ImportRejected.make({ message: "この取り込み方は無い" })),
    Effect.flatMap(({ observe }) => observe({ rows, fields })),
    Effect.flatMap(recordObservations),
    Effect.tap((recorded) =>
      Effect.logInfo("rows imported").pipe(Effect.annotateLogs({ rows: rows.length, recorded })),
    ),
    Effect.annotateLogs({ provider, format }),
    Effect.withSpan("ingest.import", { attributes: { provider, format, rows: rows.length } }),
  );
