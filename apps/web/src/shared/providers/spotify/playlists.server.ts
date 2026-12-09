import { Array as Arr, Effect, Option, pipe } from "effect";

import { SIGNAL_KIND } from "#/shared/config";
import { fetchJson } from "#/shared/providers/http.server";
import { collectedFrom, sourceOf } from "#/shared/providers/listing.server";
import { collectedListsOf, datedObservationsOf } from "#/shared/providers/observe";
import type { Fetched, Fetching } from "#/shared/providers/observe";

import { API, LIMIT } from "./api.ts";
import { FOLLOW_NEXT } from "./paging.ts";
import { Me, PlaylistItems, Playlists } from "./schemas.ts";
import type { SpotifyPlaylist, SpotifyPlaylistEntry } from "./schemas.ts";
import { trackOf } from "./subjects.ts";

const entryTrackOf = (entry: SpotifyPlaylistEntry): ReturnType<typeof trackOf> =>
  pipe(
    Option.fromNullishOr(entry.item),
    Option.orElse(() => Option.fromNullishOr(entry.track)),
    Option.flatMap(trackOf),
  );

const ownedOf = ({ headers }: Fetching): Fetched<readonly SpotifyPlaylist[]> =>
  Effect.gen(function* owned() {
    const me = yield* fetchJson({ url: `${API}/me`, headers, schema: Me });
    const playlists = yield* collectedFrom(
      sourceOf({
        first: `${API}/me/playlists?limit=${LIMIT}`,
        schema: Playlists,
        items: ({ items }) => items,
        next: FOLLOW_NEXT,
      }),
    )(headers);
    return pipe(
      playlists,
      Arr.filter(({ owner }) => owner.id === me.id),
    );
  });

export const pullPlaylists = collectedListsOf({
  listsOf: ownedOf,
  entriesOf: ({ headers }, { id }) =>
    collectedFrom(
      sourceOf({
        first: `${API}/playlists/${id}/items?limit=${LIMIT}`,
        schema: PlaylistItems,
        items: ({ items }) => items,
        next: FOLLOW_NEXT,
      }),
    )(headers),
  observe: ({ name }) =>
    datedObservationsOf({
      kind: SIGNAL_KIND.collected,
      subjectOf: entryTrackOf,
      occurredAtOf: ({ added_at: addedAt }) => addedAt,
      contextOf: () => Option.some(name),
    }),
});
