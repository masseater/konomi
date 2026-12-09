import { Schema } from "effect";

import { StatementSchema } from "#/features/serve-mcp/model/statement";
import { PROVIDER_IDS, SIGNAL_KINDS, SUBJECT_TYPES } from "#/shared/config";

/** @hime5 web.serve-mcp.tool-input.max-limit */
const MAX_LIMIT = 80;

/** @hime5 web.serve-mcp.tool-input.limit */
const Limit = Schema.optionalKey(
  Schema.Int.check(Schema.isBetween({ minimum: 1, maximum: MAX_LIMIT })).annotate({
    description: `返す件数。既定は 30、最大 ${MAX_LIMIT}`,
  }),
);

/** @hime5 web.serve-mcp.tool-input.instant */
const Instant = Schema.optionalKey(
  Schema.String.annotate({ description: "ISO 8601 の日時か日付（例: 2026-10-01）" }),
);

/** @hime5 web.serve-mcp.tool-input.providers */
const Providers = Schema.optionalKey(
  Schema.Array(Schema.Literals(PROVIDER_IDS)).annotate({ description: "絞り込むサービス" }),
);

/** @hime5 web.serve-mcp.tool-input.kinds */
const Kinds = Schema.optionalKey(
  Schema.Array(Schema.Literals(SIGNAL_KINDS)).annotate({
    description:
      "consumed=見た・聴いた、endorsed=高評価・いいね、collected=マイリストや再生リストに保存、followed=フォロー・登録",
  }),
);

/** @hime5 web.serve-mcp.tool-input.types */
const Types = Schema.optionalKey(
  Schema.Array(Schema.Literals(SUBJECT_TYPES)).annotate({
    description: "対象の種類。video・track・album・playlist・episode・person・channel",
  }),
);

/** @hime5 web.serve-mcp.tool-input.filter-fields */
const FILTER_FIELDS = {
  kinds: Kinds,
  types: Types,
  providers: Providers,
  since: Instant,
  until: Instant,
  limit: Limit,
};

/** @hime5 web.serve-mcp.tool-input.search-input */
export const SearchInput = Schema.Struct({
  keyword: Schema.optionalKey(
    Schema.String.annotate({
      description: "題名・投稿者やアーティストの名前・タグの部分一致。省略すると新しい順",
    }),
  ),
  ...FILTER_FIELDS,
});

/** @hime5 web.serve-mcp.tool-input.profile-input */
const ProfileInput = Schema.Struct(FILTER_FIELDS);

/** @hime5 web.serve-mcp.tool-input.similar-by-text */
const SimilarByText = Schema.Struct({
  by: Schema.Literal("text"),
  text: Schema.NonEmptyString.annotate({
    description: "似たものを探す元の文。曲名・雰囲気・ジャンルなど何でもよい",
  }),
});

/** @hime5 web.serve-mcp.tool-input.similar-by-subject */
const SimilarBySubject = Schema.Struct({
  by: Schema.Literal("subject"),
  subjectKey: Schema.NonEmptyString.annotate({
    description: "似たものを探す元の対象の key。taste_profile や search_signals が返したもの",
  }),
});

/** @hime5 web.serve-mcp.tool-input.similar-input */
const SimilarInput = Schema.Struct({
  query: Schema.Union([SimilarByText, SimilarBySubject]).annotate({
    description: "文から探すなら by=text、対象の key から探すなら by=subject",
  }),
  limit: Limit,
});

/** @hime5 web.serve-mcp.tool-input.note-input */
export const NoteInput = Schema.Struct({
  statements: Schema.NonEmptyArray(StatementSchema).annotate({
    description: "好みを述べた文の並び。1 文ごとに根拠の対象を付ける",
  }),
  coversUntil: Instant,
});

/** @hime5 web.serve-mcp.tool-input.empty-input */
const EmptyInput = Schema.Struct({});

/** @hime5 web.serve-mcp.tool-input.search-schema */
export const SEARCH_SCHEMA = SearchInput.pipe(
  Schema.toStandardSchemaV1,
  Schema.toStandardJSONSchemaV1,
);
/** @hime5 web.serve-mcp.tool-input.profile-schema */
export const PROFILE_SCHEMA = ProfileInput.pipe(
  Schema.toStandardSchemaV1,
  Schema.toStandardJSONSchemaV1,
);
/** @hime5 web.serve-mcp.tool-input.similar-schema */
export const SIMILAR_SCHEMA = SimilarInput.pipe(
  Schema.toStandardSchemaV1,
  Schema.toStandardJSONSchemaV1,
);
/** @hime5 web.serve-mcp.tool-input.note-schema */
export const NOTE_SCHEMA = NoteInput.pipe(Schema.toStandardSchemaV1, Schema.toStandardJSONSchemaV1);
/** @hime5 web.serve-mcp.tool-input.empty-schema */
export const EMPTY_SCHEMA = EmptyInput.pipe(
  Schema.toStandardSchemaV1,
  Schema.toStandardJSONSchemaV1,
);
