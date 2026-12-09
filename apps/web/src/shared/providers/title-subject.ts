import { Array as Arr, Option, String as Str, pipe } from "effect";

import type { ProviderId } from "#/shared/config";
import type { SubjectInput } from "#/shared/signal";

/** @hime5 web.providers.title-subject.titled-work */
type TitledWork = Readonly<{
  provider: ProviderId;
  title: string;
  series: Option.Option<string>;
  searchUrlOf: (query: string) => string;
}>;

const titleSubjectOf = ({ provider, title, series, searchUrlOf }: TitledWork): SubjectInput =>
  Option.match(series, {
    onNone: () => ({
      provider,
      externalId: `title:${title}`,
      type: "video" as const,
      title,
      url: searchUrlOf(title),
      credits: [],
      tags: [],
    }),
    onSome: (name) => ({
      provider,
      externalId: `title:${title}`,
      type: "episode" as const,
      title,
      url: searchUrlOf(name),
      credits: [],
      tags: [name],
    }),
  });

export const splitTitleSubjectOf =
  ({
    provider,
    separator,
    isSeries,
    searchUrlOf,
  }: Readonly<{
    provider: ProviderId;
    separator: string | RegExp;
    isSeries: (parts: readonly string[]) => boolean;
    searchUrlOf: (query: string) => string;
  }>) =>
  (title: string): SubjectInput => {
    const parts = Str.split(title, separator);
    return titleSubjectOf({
      provider,
      title,
      series: pipe(
        Arr.head(parts),
        Option.filter(() => isSeries(parts)),
      ),
      searchUrlOf,
    });
  };
