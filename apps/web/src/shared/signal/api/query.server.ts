import { and, count, desc, eq, gte, inArray, like, lte, or } from "drizzle-orm";
import type { SQL, SQLWrapper } from "drizzle-orm";
import { alias } from "drizzle-orm/sqlite-core";
import type { WithSubqueryWithSelection } from "drizzle-orm/sqlite-core";
import { Array as Arr, Effect, Function as Fn, Option, String as Str, pipe } from "effect";

import type { ProviderId, SignalKind, SubjectType } from "#/shared/config";
import { db } from "#/shared/db/index.server";
import { credit, signal, subject, subjectTag } from "#/shared/signal/model/signal.table";
import type { Link, SubjectInfo } from "#/shared/signal/model/taste";

/** @hime5 web.signal.query.creator */
const creator = alias(subject, "creator");

/** @hime5 web.signal.query.signal-filter */
export type SignalFilter = Readonly<{
  keyword: Option.Option<string>;
  kinds: Option.Option<readonly SignalKind[]>;
  types: Option.Option<readonly SubjectType[]>;
  providers: Option.Option<readonly ProviderId[]>;
  sinceMs: Option.Option<number>;
  untilMs: Option.Option<number>;
  limit: number;
}>;

/** @hime5 web.signal.query.found-signal */
export type FoundSignal = Readonly<{
  key: string;
  kind: SignalKind;
  context: string;
  occurredAtMs: number;
  provider: ProviderId;
  type: SubjectType;
  title: string;
  url: string;
  credits: readonly Readonly<{ key: string; title: string; url: string; type: SubjectType }>[];
  tags: readonly string[];
}>;

/** @hime5 web.signal.query.kind-count */
export type KindCount = Readonly<{
  provider: ProviderId;
  type: SubjectType;
  kind: SignalKind;
  signals: number;
}>;

const escapeLike = (keyword: string): string =>
  pipe(
    keyword,
    Str.replaceAll("\\", String.raw`\\`),
    Str.replaceAll("%", String.raw`\%`),
    Str.replaceAll("_", String.raw`\_`),
  );

const keywordCondition = (keyword: string): SQL | undefined => {
  const pattern = `%${escapeLike(keyword)}%`;
  const creditedMatch = db
    .select({ key: credit.subjectKey })
    .from(credit)
    .innerJoin(creator, eq(creator.key, credit.creatorKey))
    .where(like(creator.title, pattern));
  const taggedMatch = db
    .select({ key: subjectTag.subjectKey })
    .from(subjectTag)
    .where(like(subjectTag.tag, pattern));
  return or(
    like(subject.title, pattern),
    inArray(subject.key, creditedMatch),
    inArray(subject.key, taggedMatch),
  );
};

const conditionsOf = (filter: SignalFilter): SQL | undefined => {
  const keyword = pipe(filter.keyword, Option.map(keywordCondition));
  const kinds = pipe(
    filter.kinds,
    Option.map((ids) => inArray(signal.kind, [...ids])),
  );
  const types = pipe(
    filter.types,
    Option.map((ids) => inArray(subject.type, [...ids])),
  );
  const providers = pipe(
    filter.providers,
    Option.map((ids) => inArray(subject.provider, [...ids])),
  );
  const since = pipe(
    filter.sinceMs,
    Option.map((ms) => gte(signal.occurredAtMs, ms)),
  );
  const until = pipe(
    filter.untilMs,
    Option.map((ms) => lte(signal.occurredAtMs, ms)),
  );
  return and(...Arr.getSomes([keyword, kinds, types, providers, since, until]));
};

/** @hime5 web.signal.query.key-match */
export type KeyMatch = (column: Readonly<SQLWrapper>) => SQL;

export const among =
  (keys: readonly string[]): KeyMatch =>
  (column) =>
    inArray(column, [...keys]);

/** @hime5 web.signal.query.credit-link */
export type CreditLink = Link & Readonly<{ creator: SubjectInfo }>;

export const relationsOf = (
  match: KeyMatch,
): Effect.Effect<Readonly<{ credits: readonly CreditLink[]; tags: readonly Link[] }>> =>
  Effect.all(
    {
      credits: Effect.promise(() =>
        db
          .select({
            subjectKey: credit.subjectKey,
            target: creator.key,
            creator: {
              key: creator.key,
              title: creator.title,
              url: creator.url,
              type: creator.type,
            },
          })
          .from(credit)
          .innerJoin(creator, eq(creator.key, credit.creatorKey))
          .where(match(credit.subjectKey)),
      ),
      tags: Effect.promise(() =>
        db
          .select({ subjectKey: subjectTag.subjectKey, target: subjectTag.tag })
          .from(subjectTag)
          .where(match(subjectTag.subjectKey)),
      ),
    },
    { concurrency: 1 },
  );

/** @hime5 web.signal.query.ternary */
const TERNARY = 3;

export const relatedTo: {
  <Row extends Readonly<{ subjectKey: string }>, Out>(
    key: string,
    pick: (row: Row) => Out,
  ): (rows: readonly Row[]) => readonly Out[];
  <Row extends Readonly<{ subjectKey: string }>, Out>(
    rows: readonly Row[],
    key: string,
    pick: (row: Row) => Out,
  ): readonly Out[];
} = Fn.dual(
  TERNARY,
  <Row extends Readonly<{ subjectKey: string }>, Out>(
    rows: readonly Row[],
    key: string,
    pick: (row: Row) => Out,
  ): readonly Out[] =>
    pipe(
      rows,
      Arr.filter(({ subjectKey }) => subjectKey === key),
      Arr.map(pick),
    ),
);

/** @hime5 web.signal.query.filtered */
const FILTERED = {
  id: signal.id,
  key: subject.key,
  kind: signal.kind,
  context: signal.context,
  occurredAtMs: signal.occurredAtMs,
  provider: subject.provider,
  type: subject.type,
  title: subject.title,
  url: subject.url,
};

export const filteredSignals = (
  filter: SignalFilter,
): WithSubqueryWithSelection<typeof FILTERED, "filtered"> =>
  db
    .$with("filtered")
    .as(
      db
        .select(FILTERED)
        .from(signal)
        .innerJoin(subject, eq(subject.key, signal.subjectKey))
        .where(conditionsOf(filter)),
    );

export type Filtered = WithSubqueryWithSelection<typeof FILTERED, "filtered">;

/** @hime5 web.signal.query.binary */
const BINARY = 2;

export const overFiltered: {
  <Row>(
    build: (filtered: Filtered, filter: SignalFilter) => PromiseLike<readonly Row[]>,
  ): (filter: SignalFilter) => Effect.Effect<readonly Row[]>;
  <Row>(
    filter: SignalFilter,
    build: (filtered: Filtered, filter: SignalFilter) => PromiseLike<readonly Row[]>,
  ): Effect.Effect<readonly Row[]>;
} = Fn.dual(
  BINARY,
  <Row>(
    filter: SignalFilter,
    build: (filtered: Filtered, filter: SignalFilter) => PromiseLike<readonly Row[]>,
  ): Effect.Effect<readonly Row[]> => Effect.promise(() => build(filteredSignals(filter), filter)),
);

const signalRows = overFiltered((filtered, { limit }) =>
  db
    .with(filtered)
    .select({
      key: filtered.key,
      kind: filtered.kind,
      context: filtered.context,
      occurredAtMs: filtered.occurredAtMs,
      provider: filtered.provider,
      type: filtered.type,
      title: filtered.title,
      url: filtered.url,
    })
    .from(filtered)
    .orderBy(desc(filtered.occurredAtMs))
    .limit(limit),
);

export const findSignals = (filter: SignalFilter): Effect.Effect<readonly FoundSignal[]> =>
  signalRows(filter).pipe(
    Effect.flatMap((rows) => {
      const keys = pipe(
        rows,
        Arr.map(({ key }) => key),
        Arr.dedupe,
      );
      return Effect.all(
        { rows: Effect.succeed(rows), relations: relationsOf(among(keys)) },
        { concurrency: 1 },
      );
    }),
    Effect.map(({ rows, relations: { credits, tags } }) =>
      pipe(
        rows,
        Arr.map((row): FoundSignal => ({
          ...row,
          credits: relatedTo(credits, row.key, ({ creator: found }) => found),
          tags: relatedTo(tags, row.key, ({ target }) => target),
        })),
      ),
    ),
    Effect.withSpan("signal.find"),
  );

export const countByKind = (filter: SignalFilter): Effect.Effect<readonly KindCount[]> =>
  overFiltered(filter, (filtered) =>
    db
      .with(filtered)
      .select({
        provider: filtered.provider,
        type: filtered.type,
        kind: filtered.kind,
        signals: count(filtered.id),
      })
      .from(filtered)
      .groupBy(filtered.provider, filtered.type, filtered.kind),
  ).pipe(Effect.withSpan("signal.count-by-kind"));

export const existingSubjectKeys = (keys: readonly string[]): Effect.Effect<readonly string[]> =>
  Effect.promise(() =>
    db
      .select({ key: subject.key })
      .from(subject)
      .where(inArray(subject.key, [...keys])),
  ).pipe(Effect.map(Arr.map(({ key }) => key)));
