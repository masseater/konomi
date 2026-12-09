import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { sessionQuery } from "#/home/session";
import { ConnectionList } from "#/ingest-history";

/** @hime5 web.home.owner-area.sign-in */
const SIGN_IN = "ログインしてサービスをつなぐ";

export const OwnerArea = (): ReactNode => {
  const session = useQuery(sessionQuery);
  if (session.status !== "success") {
    return false;
  }
  if (session.data === null) {
    return (
      <Link to="/sign-in" className="underline">
        {SIGN_IN}
      </Link>
    );
  }
  return <ConnectionList />;
};
