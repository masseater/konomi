import { Array as Arr, Option, pipe, Function as Fn } from "effect";

import { PROVIDER_ID, SIGNAL_KIND, SUBJECT_TYPE } from "#/config";
import { creatorFrom, linkedBy } from "#/providers/creator-input";
import { textOr } from "#/providers/non-blank";
import { datedObservationsOf } from "#/providers/observe";
import { publishedOf } from "#/providers/subject-fields";
import { subjectIn } from "#/providers/subject-in";
import type { CreatorInput, SubjectInput } from "#/signal";

import type { QiitaItem } from "./schemas.ts";

/** @hime5 web.providers.qiita.subjects.web */
const WEB = "https://qiita.com";

const personOf = creatorFrom({ provider: PROVIDER_ID.qiita })(
  linkedBy({ idPrefix: "user:", urlBase: `${WEB}/` }),
);

const authorOf = (author: QiitaItem["user"]): CreatorInput =>
  personOf({ id: author.id, name: textOr(author.id)(author.name) });

const articleOf = (item: QiitaItem): SubjectInput =>
  subjectIn(PROVIDER_ID.qiita)({
    externalId: item.id,
    type: SUBJECT_TYPE.post,
    title: item.title,
    url: item.url,
    ...publishedOf(Option.some(item.created_at)),
    credits: [authorOf(item.user)],
    tags: pipe(
      item.tags,
      Arr.map(({ name }) => name),
    ),
  });

export const stockObservationsOf = datedObservationsOf({
  kind: SIGNAL_KIND.collected,
  subjectOf: Fn.flow(articleOf, Option.some),
});
