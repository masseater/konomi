/** @hime5 web.config.vocabulary.provider-id */
export const PROVIDER_ID = {
  anilist: "anilist",
  annict: "annict",
  appleMusic: "apple-music",
  bluesky: "bluesky",
  filmarks: "filmarks",
  github: "github",
  hatena: "hatena",
  kindle: "kindle",
  lastfm: "lastfm",
  letterboxd: "letterboxd",
  listenbrainz: "listenbrainz",
  mastodon: "mastodon",
  misskey: "misskey",
  myanimelist: "myanimelist",
  netflix: "netflix",
  niconico: "niconico",
  openlibrary: "openlibrary",
  pinterest: "pinterest",
  pixiv: "pixiv",
  playstation: "playstation",
  primeVideo: "prime-video",
  qiita: "qiita",
  raindrop: "raindrop",
  reddit: "reddit",
  soundcloud: "soundcloud",
  spotify: "spotify",
  steam: "steam",
  trakt: "trakt",
  twilog: "twilog",
  twitch: "twitch",
  vocadb: "vocadb",
  vrchat: "vrchat",
  xbox: "xbox",
  youtube: "youtube",
} as const;

export const PROVIDER_IDS = [
  PROVIDER_ID.anilist,
  PROVIDER_ID.annict,
  PROVIDER_ID.appleMusic,
  PROVIDER_ID.bluesky,
  PROVIDER_ID.filmarks,
  PROVIDER_ID.github,
  PROVIDER_ID.hatena,
  PROVIDER_ID.kindle,
  PROVIDER_ID.lastfm,
  PROVIDER_ID.letterboxd,
  PROVIDER_ID.listenbrainz,
  PROVIDER_ID.mastodon,
  PROVIDER_ID.misskey,
  PROVIDER_ID.myanimelist,
  PROVIDER_ID.netflix,
  PROVIDER_ID.niconico,
  PROVIDER_ID.openlibrary,
  PROVIDER_ID.pinterest,
  PROVIDER_ID.pixiv,
  PROVIDER_ID.playstation,
  PROVIDER_ID.primeVideo,
  PROVIDER_ID.qiita,
  PROVIDER_ID.raindrop,
  PROVIDER_ID.reddit,
  PROVIDER_ID.soundcloud,
  PROVIDER_ID.spotify,
  PROVIDER_ID.steam,
  PROVIDER_ID.trakt,
  PROVIDER_ID.twilog,
  PROVIDER_ID.twitch,
  PROVIDER_ID.vocadb,
  PROVIDER_ID.vrchat,
  PROVIDER_ID.xbox,
  PROVIDER_ID.youtube,
] as const;

/** @hime5 web.config.vocabulary.signal-kind */
export const SIGNAL_KIND = {
  consumed: "consumed",
  endorsed: "endorsed",
  collected: "collected",
  followed: "followed",
} as const;

export const SIGNAL_KINDS = [
  SIGNAL_KIND.consumed,
  SIGNAL_KIND.endorsed,
  SIGNAL_KIND.collected,
  SIGNAL_KIND.followed,
] as const;

/** @hime5 web.config.vocabulary.event-signal-kinds */
export const EVENT_SIGNAL_KINDS = [SIGNAL_KIND.consumed] as const;

/** @hime5 web.config.vocabulary.subject-type */
export const SUBJECT_TYPE = {
  video: "video",
  track: "track",
  album: "album",
  playlist: "playlist",
  episode: "episode",
  person: "person",
  channel: "channel",
  game: "game",
  series: "series",
  movie: "movie",
  book: "book",
  post: "post",
  artwork: "artwork",
  item: "item",
  world: "world",
  repository: "repository",
  page: "page",
} as const;

export const SUBJECT_TYPES = [
  SUBJECT_TYPE.video,
  SUBJECT_TYPE.track,
  SUBJECT_TYPE.album,
  SUBJECT_TYPE.playlist,
  SUBJECT_TYPE.episode,
  SUBJECT_TYPE.person,
  SUBJECT_TYPE.channel,
  SUBJECT_TYPE.game,
  SUBJECT_TYPE.series,
  SUBJECT_TYPE.movie,
  SUBJECT_TYPE.book,
  SUBJECT_TYPE.post,
  SUBJECT_TYPE.artwork,
  SUBJECT_TYPE.item,
  SUBJECT_TYPE.world,
  SUBJECT_TYPE.repository,
  SUBJECT_TYPE.page,
] as const;

export type ProviderId = (typeof PROVIDER_IDS)[number];

export type SignalKind = (typeof SIGNAL_KINDS)[number];

export type SubjectType = (typeof SUBJECT_TYPES)[number];
