import { Option, pipe } from "effect";

import { PROVIDER_ID, SUBJECT_TYPE } from "#/shared/config";
import { creatorFrom, withoutRelations } from "#/shared/providers/creator-input";
import { textOr } from "#/shared/providers/non-blank";
import { orEmpty, subjectIn } from "#/shared/providers/subject-in";
import type { CreatorInput, SubjectInput } from "#/shared/signal";

import type { MisskeyNote, MisskeyUser } from "./schemas.ts";

const acctOf = ({ username, host }: MisskeyUser): string =>
  pipe(
    Option.fromNullishOr(host),
    Option.map((name) => `${username}@${name}`),
    Option.getOrElse(() => username),
  );

const accountOf = (origin: string): ((user: MisskeyUser) => CreatorInput) =>
  creatorFrom({ provider: PROVIDER_ID.misskey })({
    externalId: ({ id }) => `${origin}/users/${id}`,
    title: (user) => textOr(acctOf(user))(user.name),
    url: (user) => `${origin}/@${acctOf(user)}`,
  });

export const followedOf =
  (origin: string) =>
  (user: MisskeyUser): SubjectInput =>
    withoutRelations(accountOf(origin)(user));

export const noteOf =
  (origin: string) =>
  (note: MisskeyNote): SubjectInput => {
    const url = `${origin}/notes/${note.id}`;
    return subjectIn(PROVIDER_ID.misskey)({
      externalId: url,
      type: SUBJECT_TYPE.post,
      text: Option.fromNullishOr(note.text),
      url,
      publishedAt: note.createdAt,
      credits: [accountOf(origin)(note.user)],
      tags: orEmpty(note.tags),
    });
  };
