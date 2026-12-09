import { Schema } from "effect";

/** @hime5 web.providers.listenbrainz.schemas.optional-text */
const OptionalText = Schema.String.pipe(Schema.NullOr, Schema.optional);

/** @hime5 web.providers.listenbrainz.schemas.artist */
const Artist = Schema.Struct({ artist_credit_name: Schema.String, artist_mbid: Schema.String });

/** @hime5 web.providers.listenbrainz.schemas.mapping */
const Mapping = Schema.Struct({
  recording_mbid: OptionalText,
  artists: Artist.pipe(Schema.Array, Schema.optional),
});

/** @hime5 web.providers.listenbrainz.schemas.additional-info */
const AdditionalInfo = Schema.Struct({
  recording_mbid: OptionalText,
  duration_ms: Schema.Finite.pipe(Schema.NullOr, Schema.optional),
});

/** @hime5 web.providers.listenbrainz.schemas.track-metadata */
const TrackMetadata = Schema.Struct({
  track_name: Schema.String,
  artist_name: Schema.String,
  release_name: OptionalText,
  additional_info: AdditionalInfo.pipe(Schema.NullOr, Schema.optional),
  mbid_mapping: Mapping.pipe(Schema.NullOr, Schema.optional),
});

/** @hime5 web.providers.listenbrainz.schemas.listen */
const Listen = Schema.Struct({
  listened_at: Schema.Int,
  recording_msid: Schema.String,
  track_metadata: TrackMetadata,
});

/** @hime5 web.providers.listenbrainz.schemas.listens-payload */
const ListensPayload = Schema.Struct({ listens: Schema.Array(Listen) });

/** @hime5 web.providers.listenbrainz.schemas.listens */
export const Listens = Schema.Struct({ payload: ListensPayload });

/** @hime5 web.providers.listenbrainz.schemas.loved-recording */
const LovedRecording = Schema.Struct({
  created: Schema.Int,
  recording_mbid: OptionalText,
  recording_msid: OptionalText,
  track_metadata: TrackMetadata.pipe(Schema.NullOr, Schema.optional),
});

/** @hime5 web.providers.listenbrainz.schemas.feedback */
export const Feedback = Schema.Struct({ feedback: Schema.Array(LovedRecording) });

export type ListenBrainzListen = typeof Listen.Type;
export type ListenBrainzLoved = typeof LovedRecording.Type;
export type ListenBrainzTrack = typeof TrackMetadata.Type;
