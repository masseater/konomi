import { Array as Arr, Match, Number as Num, Option, Order, Record as Rec, pipe } from "effect";

import { SIGNAL_KIND } from "#/shared/config";
import type { SignalKind, SubjectType } from "#/shared/config";

/** @hime5 web.signal.taste.day-ms */
const DAY_MS = 86_400_000;

/** @hime5 web.signal.taste.horizons */
const HORIZONS = {
  recent: { halfLifeDays: 30 },
  lasting: { halfLifeDays: 365 },
} as const;

const KIND_WEIGHTS = {
  consumed: 1,
  endorsed: 2,
  collected: 3,
  followed: 3,
} as const satisfies Readonly<Record<SignalKind, number>>;

/** @hime5 web.signal.taste.rising-ratio */
const RISING_RATIO = 1.5;
/** @hime5 web.signal.taste.fading-ratio */
const FADING_RATIO = 0.67;
/** @hime5 web.signal.taste.half */
const HALF = 0.5;
const CREATOR_TYPES: readonly SubjectType[] = ["person", "channel"];
/** @hime5 web.signal.taste.share-digits */
const SHARE_DIGITS = 3;

type Horizon = keyof typeof HORIZONS;

/** @hime5 web.signal.taste.trend */
export type Trend = "rising" | "steady" | "fading";

/** @hime5 web.signal.taste.signal-bucket */
export type SignalBucket = Readonly<{
  subjectKey: string;
  kind: SignalKind;
  signals: number;
  atMs: number;
}>;

/** @hime5 web.signal.taste.subject-info */
export type SubjectInfo = Readonly<{ key: string; title: string; url: string; type: SubjectType }>;

/** @hime5 web.signal.taste.link */
export type Link = Readonly<{ subjectKey: string; target: string }>;

/** @hime5 web.signal.taste.taste-input */
export type TasteInput = Readonly<{
  nowMs: number;
  buckets: readonly SignalBucket[];
  subjects: readonly SubjectInfo[];
  credits: readonly Link[];
  tags: readonly Link[];
  limit: number;
}>;

/** @hime5 web.signal.taste.affinity */
export type Affinity = Readonly<{
  lasting: number;
  recent: number;
  trend: Trend;
  signals: number;
  lastAtMs: number;
}>;

/** @hime5 web.signal.taste.subject-affinity */
export type SubjectAffinity = Affinity & SubjectInfo;

/** @hime5 web.signal.taste.tag-affinity */
export type TagAffinity = Affinity & Readonly<{ tag: string }>;

export type Facet<Item> = Readonly<{ top: readonly Item[]; rising: readonly Item[] }>;

/** @hime5 web.signal.taste */
export type Taste = Readonly<{
  subjects: Facet<SubjectAffinity>;
  creators: Facet<SubjectAffinity>;
  tags: Facet<TagAffinity>;
}>;

/** @hime5 web.signal.taste.score */
type Score = Readonly<{
  recent: number;
  lasting: number;
  signals: number;
  lastAtMs: number;
}>;

const EMPTY_SCORE: Score = { recent: 0, lasting: 0, signals: 0, lastAtMs: 0 };

const decay = (horizon: Horizon, ageMs: number): number =>
  HALF ** (ageMs / (HORIZONS[horizon].halfLifeDays * DAY_MS));

const sumOf = <Value>(values: readonly Value[], pick: (value: Value) => number): number =>
  pipe(values, Arr.map(pick), Num.sumAll);

const latestOf = <Value>(values: readonly Value[], pick: (value: Value) => number): number =>
  Math.max(EMPTY_SCORE.lastAtMs, ...pipe(values, Arr.map(pick)));

const sumScores = (scores: readonly Score[]): Score => ({
  recent: sumOf(scores, ({ recent }) => recent),
  lasting: sumOf(scores, ({ lasting }) => lasting),
  signals: sumOf(scores, ({ signals }) => signals),
  lastAtMs: latestOf(scores, ({ lastAtMs }) => lastAtMs),
});

const decayedOf = (
  buckets: readonly SignalBucket[],
  nowMs: number,
  horizon: Horizon,
): Readonly<Record<SignalKind, number>> => {
  const decayed = (kind: SignalKind): number =>
    sumOf(
      pipe(
        buckets,
        Arr.filter((bucket) => bucket.kind === kind),
      ),
      ({ signals, atMs }) => signals * decay(horizon, nowMs - atMs),
    );
  return {
    consumed: decayed(SIGNAL_KIND.consumed),
    endorsed: decayed(SIGNAL_KIND.endorsed),
    collected: decayed(SIGNAL_KIND.collected),
    followed: decayed(SIGNAL_KIND.followed),
  };
};

const weigh = (decayed: Readonly<Record<SignalKind, number>>): number =>
  KIND_WEIGHTS.consumed * Math.log1p(decayed.consumed) +
  KIND_WEIGHTS.endorsed * decayed.endorsed +
  KIND_WEIGHTS.collected * decayed.collected +
  KIND_WEIGHTS.followed * decayed.followed;

const subjectScore = (buckets: readonly SignalBucket[], nowMs: number): Score => ({
  recent: weigh(decayedOf(buckets, nowMs, "recent")),
  lasting: weigh(decayedOf(buckets, nowMs, "lasting")),
  signals: sumOf(buckets, ({ signals }) => signals),
  lastAtMs: latestOf(buckets, ({ atMs }) => atMs),
});

const rollUp = (
  scores: Readonly<Record<string, Score>>,
  links: readonly Link[],
): Readonly<Record<string, Score>> =>
  pipe(
    links,
    Arr.groupBy(({ target }) => target),
    Rec.map((group) =>
      pipe(
        group,
        Arr.map(({ subjectKey }) => scores[subjectKey] ?? EMPTY_SCORE),
        sumScores,
      ),
    ),
  );

const trendOf = (ratio: number): Trend =>
  Match.value(ratio).pipe(
    Match.when(Num.isGreaterThanOrEqualTo(RISING_RATIO), (): Trend => "rising"),
    Match.when(Num.isLessThanOrEqualTo(FADING_RATIO), (): Trend => "fading"),
    Match.orElse((): Trend => "steady"),
  );

const roundShare = (share: number): number => Num.round(share, SHARE_DIGITS);

const totalOf = (scores: readonly Score[], horizon: Horizon): number =>
  Math.max(
    Number.EPSILON,
    sumOf(scores, (score) => score[horizon]),
  );

const affinityOf = (score: Score, recentTotal: number, lastingTotal: number): Affinity => {
  const lasting = score.lasting / lastingTotal;
  const recent = score.recent / recentTotal;
  return {
    lasting: roundShare(lasting),
    recent: roundShare(recent),
    trend: trendOf(recent / Math.max(Number.EPSILON, lasting)),
    signals: score.signals,
    lastAtMs: score.lastAtMs,
  };
};

const facetOf = <Description extends object>(
  scores: Readonly<Record<string, Score>>,
  describe: (key: string) => Option.Option<Description>,
  limit: number,
): Facet<Description & Affinity> => {
  const values = Rec.values(scores);
  const recentTotal = totalOf(values, "recent");
  const lastingTotal = totalOf(values, "lasting");
  const items = pipe(
    Rec.toEntries(scores),
    Arr.map(([key, score]) =>
      Option.map(describe(key), (found): Description & Affinity => ({
        ...found,
        ...affinityOf(score, recentTotal, lastingTotal),
      })),
    ),
    Arr.getSomes,
  );
  const descending = Order.flip(Order.Number);
  return {
    top: pipe(
      items,
      Arr.sortWith(({ lasting }) => lasting, descending),
      Arr.take(limit),
    ),
    rising: pipe(
      items,
      Arr.filter(({ trend }) => trend === "rising"),
      Arr.sortWith(({ recent }) => recent, descending),
      Arr.take(limit),
    ),
  };
};

export const tasteOf = (input: TasteInput): Taste => {
  const subjectScores = pipe(
    input.buckets,
    Arr.groupBy(({ subjectKey }) => subjectKey),
    Rec.map((buckets) => subjectScore(buckets, input.nowMs)),
  );
  const info = pipe(
    input.subjects,
    Arr.map((found): readonly [string, SubjectInfo] => [found.key, found]),
    Rec.fromEntries,
  );
  const describeSubject = (key: string): Option.Option<SubjectInfo> => Rec.get(info, key);
  const isCreator = (key: string): boolean =>
    Option.exists(Rec.get(info, key), ({ type }) => Arr.contains(CREATOR_TYPES, type));
  const creatorScores = Rec.union(
    rollUp(subjectScores, input.credits),
    pipe(
      subjectScores,
      Rec.filter((_score, key) => isCreator(key)),
    ),
    (left, right) => sumScores([left, right]),
  );
  return {
    subjects: facetOf(
      pipe(
        subjectScores,
        Rec.filter((_score, key) => !Rec.has(creatorScores, key)),
      ),
      describeSubject,
      input.limit,
    ),
    creators: facetOf(creatorScores, describeSubject, input.limit),
    tags: facetOf(rollUp(subjectScores, input.tags), (tag) => Option.some({ tag }), input.limit),
  };
};
