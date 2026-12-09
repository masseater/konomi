import { Array as Arr, Option, pipe } from "effect";

import { PROVIDER_ID } from "#/shared/config";
import { parsedEpoch } from "#/shared/providers/epoch";
import { listEntriesOf } from "#/shared/providers/observe";
import { orEmpty, seriesOrBook, subjectIn } from "#/shared/providers/subject-in";
import type { Observation, SubjectInput } from "#/shared/signal";

import { LIST, WEB } from "./api.ts";
import type { LISTS } from "./api.ts";
import type { MalEntry } from "./schemas.ts";

export type MalList = (typeof LISTS)[number];

/** @hime5 web.providers.myanimelist.subjects.liked-score */
const LIKED_SCORE = 8;
/** @hime5 web.providers.myanimelist.subjects.status-label */
const STATUS_LABEL: Readonly<Record<string, string>> = {
  watching: "見てる",
  reading: "読んでる",
  completed: "見た・読んだ",
  on_hold: "止めている",
  dropped: "やめた",
  plan_to_watch: "見たい",
  plan_to_read: "読みたい",
};

const entryOf =
  (list: MalList) =>
  ({ node }: MalEntry): SubjectInput =>
    subjectIn(PROVIDER_ID.myanimelist)({
      externalId: `${list}:${node.id}`,
      type: seriesOrBook(list === LIST.anime),
      title: node.title,
      url: `${WEB}/${list}/${node.id}`,
      tags: [
        ...pipe(
          orEmpty(node.genres),
          Arr.map(({ name }) => name),
        ),
        ...pipe(
          Option.fromNullishOr(node.start_season),
          Option.map(({ year }) => String(year)),
          Option.toArray,
        ),
      ],
    });

export const entryObservationsOf = ({
  list,
  fetchedAt,
}: Readonly<{ list: MalList; fetchedAt: number }>): ((entry: MalEntry) => readonly Observation[]) =>
  listEntriesOf<MalEntry>({
    subjectOf: entryOf(list),
    occurredAtOf: ({ list_status: { updated_at: updatedAt } }) =>
      parsedEpoch(Option.fromNullishOr(updatedAt)),
    statusOf: ({ list_status: { status } }) => status,
    labels: STATUS_LABEL,
    scoreOf: ({ list_status: { score } }) => score,
    likedFrom: LIKED_SCORE,
    completedStatus: "completed",
  })(fetchedAt);
