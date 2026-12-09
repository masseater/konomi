import type { ProviderId, SignalKind, SubjectType } from "#/shared/config";

/** @hime5 web.signal.observation.creator-input */
export type CreatorInput = Readonly<{
  provider: ProviderId;
  externalId: string;
  type: SubjectType;
  title: string;
  url: string;
  durationSec?: number;
  publishedAtMs?: number;
}>;

/** @hime5 web.signal.observation.subject-input */
export type SubjectInput = CreatorInput &
  Readonly<{ credits: readonly CreatorInput[]; tags: readonly string[] }>;

/** @hime5 web.signal.observation */
export type Observation = Readonly<{
  kind: SignalKind;
  subject: SubjectInput;
  occurredAtMs: number;
  context?: string;
}>;

export type ListingKind = Extract<SignalKind, "endorsed" | "collected">;
