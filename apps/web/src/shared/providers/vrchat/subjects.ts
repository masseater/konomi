import { Array as Arr, Option, String as Str, pipe, Function as Fn } from "effect";

import { PROVIDER_ID, SIGNAL_KIND, SUBJECT_TYPE } from "#/shared/config";
import type { SubjectType } from "#/shared/config";
import { creatorFrom, linkedBy } from "#/shared/providers/creator-input";
import { datedObservationsOf, followedCreatorsAt } from "#/shared/providers/observe";
import type { Observer } from "#/shared/providers/observe";
import { orEmpty, subjectIn } from "#/shared/providers/subject-in";
import type { SubjectInput } from "#/shared/signal";

import { AUTHOR_TAG, WEB } from "./api.ts";
import type { VrchatFriend, VrchatWork } from "./schemas.ts";

/** @hime5 web.providers.vrchat.subjects.work-kind */
export type WorkKind = "world" | "avatar";

const TYPE_OF: Readonly<Record<WorkKind, SubjectType>> = {
  world: SUBJECT_TYPE.world,
  avatar: SUBJECT_TYPE.item,
};

const personOf = creatorFrom({ provider: PROVIDER_ID.vrchat })(
  linkedBy({ idPrefix: "user:", urlBase: `${WEB}/user/` }),
);

const authorTagsOf = (tags: readonly string[] | undefined): readonly string[] =>
  pipe(
    orEmpty(tags),
    Arr.filter(Str.startsWith(AUTHOR_TAG)),
    Arr.map(Str.slice(AUTHOR_TAG.length)),
  );

const workOf =
  (kind: WorkKind) =>
  (work: VrchatWork): SubjectInput =>
    subjectIn(PROVIDER_ID.vrchat)({
      externalId: `${kind}:${work.id}`,
      type: TYPE_OF[kind],
      title: work.name,
      url: `${WEB}/${kind}/${work.id}`,
      credits: pipe(
        Option.fromUndefinedOr(work.authorId),
        Option.map((id) => personOf({ id, name: work.authorName })),
        Option.toArray,
      ),
      tags: authorTagsOf(work.tags),
    });

export const favoriteObservationsOf = (kind: WorkKind): Observer<VrchatWork> =>
  datedObservationsOf({
    kind: SIGNAL_KIND.collected,
    subjectOf: Fn.flow(workOf(kind), Option.some),
  });

export const friendObservationsOf = followedCreatorsAt(({ id, displayName }: VrchatFriend) =>
  personOf({ id, name: displayName }),
);
