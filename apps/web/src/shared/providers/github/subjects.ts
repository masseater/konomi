import { Option, Function as Fn } from "effect";

import { creatorFrom } from "#/shared/providers/creator-input";
import { followedCreatorsAt, datedObservationsOf } from "#/shared/providers/observe";
import { orEmpty, subjectIn } from "#/shared/providers/subject-in";
import type { CreatorInput, SubjectInput } from "#/shared/signal";

import type { GitHubAccount, GitHubStar } from "./schemas.ts";

const accountOf: (account: GitHubAccount) => CreatorInput = creatorFrom({ provider: "github" })({
  externalId: ({ id }) => String(id),
  title: ({ login }) => login,
  url: ({ html_url: url }) => url,
});

const repositoryOf = ({ repo }: GitHubStar): SubjectInput =>
  subjectIn("github")({
    externalId: String(repo.id),
    type: "repository",
    title: repo.full_name,
    url: repo.html_url,
    credits: [accountOf(repo.owner)],
    tags: [...Option.toArray(Option.fromNullishOr(repo.language)), ...orEmpty(repo.topics)],
  });

export const starObservationsOf = datedObservationsOf({
  kind: "endorsed",
  subjectOf: Fn.flow(repositoryOf, Option.some),
  occurredAtOf: ({ starred_at: starredAt }: GitHubStar) => starredAt,
});

export const followObservationsOf = followedCreatorsAt(accountOf);
