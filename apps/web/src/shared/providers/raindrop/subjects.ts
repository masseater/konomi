import { Option, Function as Fn } from "effect";

import { PROVIDER_ID, SIGNAL_KIND, SUBJECT_TYPE } from "#/shared/config";
import { datedObservationsOf } from "#/shared/providers/observe";
import { orEmpty, subjectIn } from "#/shared/providers/subject-in";
import type { SubjectInput } from "#/shared/signal";

import type { RaindropItem } from "./schemas.ts";

const pageOf = ({ _id: id, ...item }: RaindropItem): SubjectInput =>
  subjectIn(PROVIDER_ID.raindrop)({
    externalId: String(id),
    type: SUBJECT_TYPE.page,
    text: Option.fromNullishOr(item.title),
    url: item.link,
    tags: [...orEmpty(item.tags), ...Option.toArray(Option.fromNullishOr(item.domain))],
  });

export const raindropObservationsOf = datedObservationsOf({
  kind: SIGNAL_KIND.collected,
  subjectOf: Fn.flow(pageOf, Option.some),
  occurredAtOf: ({ created }: RaindropItem) => created,
});
