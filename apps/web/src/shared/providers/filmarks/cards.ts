import { Array as Arr, Option, String as Str, pipe } from "effect";
import { parse } from "node-html-parser";

/** @hime5 web.providers.filmarks.cards.card */
export type Card = Readonly<{
  path: string;
  title: string;
  label: string;
  score: Option.Option<number>;
}>;

/** @hime5 web.providers.filmarks.cards */
export type Cards = Readonly<{ cards: readonly Card[]; next: Option.Option<string> }>;

/** @hime5 web.providers.filmarks.cards.selectors */
type Selectors = Readonly<{ card: string; title: string }>;

/** @hime5 web.providers.filmarks.cards.element */
type Element = Readonly<{
  text: string;
  firstChild: Readonly<{ text: string }> | undefined;
  getAttribute: (key: string) => string | undefined;
  querySelector: (selector: string) => Element | null;
}>;

/** @hime5 web.providers.filmarks.cards.hash */
const HASH = "#";
/** @hime5 web.providers.filmarks.cards.href */
const HREF = "href";
/** @hime5 web.providers.filmarks.cards.score */
const SCORE = ".c-rating__score";
/** @hime5 web.providers.filmarks.cards.next */
const NEXT = "a[rel=next]";

const find =
  (selector: string) =>
  (element: Element): Option.Option<Element> =>
    Option.fromNullishOr(element.querySelector(selector));

const pathOf = (anchor: Element): Option.Option<string> =>
  pipe(
    Option.fromUndefinedOr(anchor.getAttribute(HREF)),
    Option.flatMap((href) => Arr.head(Str.split(href, HASH))),
  );

const titleOf = (anchor: Element): string =>
  pipe(
    Option.fromUndefinedOr(anchor.firstChild),
    Option.map(({ text }) => text),
    Option.getOrElse(() => anchor.text),
    Str.trim,
  );

const scoreOf = (element: Element): Option.Option<number> =>
  pipe(
    find(SCORE)(element),
    Option.map(({ text }) => Number(text)),
    Option.filter(Number.isFinite),
  );

const cardOf =
  (selector: string) =>
  (element: Element): Option.Option<Card> =>
    pipe(
      find(selector)(element),
      Option.flatMap((anchor) =>
        Option.map(pathOf(anchor), (path) => ({
          path,
          title: titleOf(anchor),
          label: Str.trim(anchor.text),
          score: scoreOf(element),
        })),
      ),
    );

const cardsOf =
  (selectors: Selectors) =>
  (html: string): Cards => {
    const root = parse(html);
    return {
      cards: pipe(
        root.querySelectorAll(selectors.card),
        Arr.map(cardOf(selectors.title)),
        Arr.getSomes,
      ),
      next: pipe(find(NEXT)(root), Option.flatMap(pathOf)),
    };
  };

export const markCardsOf = cardsOf({ card: ".c-content-card", title: ".c-content-card__title a" });

export const clipCardsOf = cardsOf({ card: ".c-content-item", title: ".c-content-item__title a" });
