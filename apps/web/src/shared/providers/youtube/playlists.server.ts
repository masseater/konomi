import { Option } from "effect";

import { SIGNAL_KIND } from "#/shared/config";
import { collectedFrom, sourceOf } from "#/shared/providers/listing.server";
import { collectedListsOf, datedObservationsOf } from "#/shared/providers/observe";

import { API, LIMIT } from "./api.ts";
import { TOKEN_NEXT } from "./page.ts";
import { PlaylistItems, Playlists } from "./schemas.ts";
import { videoOf } from "./subjects.ts";

export const pullPlaylists = collectedListsOf({
  listsOf: ({ headers }) =>
    collectedFrom(
      sourceOf({
        first: `${API}/playlists?mine=true&part=snippet&maxResults=${LIMIT}`,
        schema: Playlists,
        items: ({ items }) => items,
        next: TOKEN_NEXT,
      }),
    )(headers),
  entriesOf: ({ headers }, { id }) =>
    collectedFrom(
      sourceOf({
        first: `${API}/playlistItems?playlistId=${id}&part=snippet,contentDetails&maxResults=${LIMIT}`,
        schema: PlaylistItems,
        items: ({ items }) => items,
        next: TOKEN_NEXT,
      }),
    )(headers),
  observe: ({ snippet }) =>
    datedObservationsOf({
      kind: SIGNAL_KIND.collected,
      subjectOf: videoOf,
      occurredAtOf: (item) => item.snippet.publishedAt,
      contextOf: () => Option.some(snippet.title),
    }),
});
