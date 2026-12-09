import type { PixivUser } from "@book000/pixivts";
import { Array as Arr, Function as Fn, Option, pipe } from "effect";

import { PROVIDER_ID, SIGNAL_KIND, SUBJECT_TYPE } from "#/shared/config";
import { creatorFrom, linkedBy } from "#/shared/providers/creator-input";
import { datedObservationsOf, followedCreatorsAt } from "#/shared/providers/observe";
import { subjectIn } from "#/shared/providers/subject-in";
import type { SubjectInput } from "#/shared/signal";

import { WEB } from "./api.ts";

type User = Pick<PixivUser, "id" | "name">;
/** @hime5 web.providers.pixiv.subjects.work */
type Work = Readonly<{
  id: number;
  title: string;
  user: User;
  tags: readonly Readonly<{ name: string }>[];
  createDate: string;
}>;

const creatorOf = creatorFrom({ provider: PROVIDER_ID.pixiv })(
  linkedBy({ idPrefix: "user:", urlBase: `${WEB}/users/` }),
);

const workOf =
  ({
    kind,
    url,
  }: Readonly<{
    kind: typeof SUBJECT_TYPE.artwork | typeof SUBJECT_TYPE.book;
    url: (id: number) => string;
  }>) =>
  (work: Work): SubjectInput =>
    subjectIn(PROVIDER_ID.pixiv)({
      externalId: `${kind}:${work.id}`,
      type: kind,
      title: work.title,
      url: url(work.id),
      publishedAtMs: Date.parse(work.createDate),
      credits: [creatorOf(work.user)],
      tags: pipe(
        work.tags,
        Arr.map(({ name }) => name),
      ),
    });

const illustOf = workOf({ kind: SUBJECT_TYPE.artwork, url: (id) => `${WEB}/artworks/${id}` });
const novelOf = workOf({ kind: SUBJECT_TYPE.book, url: (id) => `${WEB}/novel/show.php?id=${id}` });

export const illustObservationsOf = datedObservationsOf({
  kind: SIGNAL_KIND.collected,
  subjectOf: Fn.flow(illustOf, Option.some),
});

export const novelObservationsOf = datedObservationsOf({
  kind: SIGNAL_KIND.collected,
  subjectOf: Fn.flow(novelOf, Option.some),
});

export const followObservationsOf = followedCreatorsAt(creatorOf);
