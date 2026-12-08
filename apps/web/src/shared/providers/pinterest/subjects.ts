import { Array as Arr, Option, pipe, Function as Fn } from "effect";

import { datedObservationsOf } from "#/shared/providers/observe";
import { subjectIn } from "#/shared/providers/subject-in";
import type { SubjectInput } from "#/shared/signal";

import { WEB } from "./api.ts";
import type { PinterestPin } from "./schemas.ts";

const pinOf = (pin: PinterestPin): SubjectInput => {
  const url = `${WEB}/pin/${pin.id}`;
  const text = pipe(
    [pin.title, pin.description],
    Arr.map(Option.fromNullishOr),
    Arr.getSomes,
    Arr.head,
  );
  return subjectIn("pinterest")({
    externalId: pin.id,
    type: "artwork",
    text,
    url,
    tags: pipe(
      Option.fromNullishOr(pin.link),
      Option.flatMap((link) => Option.liftThrowable(() => new URL(link).hostname)()),
      Option.toArray,
    ),
  });
};

export const pinObservationsOf = datedObservationsOf({
  kind: "collected",
  subjectOf: Fn.flow(pinOf, Option.some),
  occurredAtOf: ({ created_at: createdAt }: PinterestPin) => createdAt,
});
