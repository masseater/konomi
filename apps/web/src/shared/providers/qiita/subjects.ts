import { Array as Arr, Option, pipe, Function as Fn } from "effect";

import { creatorFrom, linkedBy } from "#/shared/providers/creator-input";
import { textOr } from "#/shared/providers/non-blank";
import { datedObservationsOf } from "#/shared/providers/observe";
import { publishedOf } from "#/shared/providers/subject-fields";
import { subjectIn } from "#/shared/providers/subject-in";
import type { CreatorInput, SubjectInput } from "#/shared/signal";

import type { QiitaItem } from "./schemas.ts";

const WEB = "https://qiita.com";

const personOf = creatorFrom({ provider: "qiita" })(
  linkedBy({ idPrefix: "user:", urlBase: `${WEB}/` }),
);

const authorOf = (author: QiitaItem["user"]): CreatorInput =>
  personOf({ id: author.id, name: textOr(author.id)(author.name) });

const articleOf = (item: QiitaItem): SubjectInput =>
  subjectIn("qiita")({
    externalId: item.id,
    type: "post",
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
  kind: "collected",
  subjectOf: Fn.flow(articleOf, Option.some),
});
