import type { ReactNode } from "react";

/** @hime5 web.ingest-history.authorize-page-link.open */
const OPEN = "保存してから許可の画面を開く";

export const AuthorizePageLink = ({ path }: Readonly<{ path: string }>): ReactNode => (
  <a className="text-sm underline" href={path}>
    {OPEN}
  </a>
);
