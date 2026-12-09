import { queryOptions } from "@tanstack/react-query";

import { authClient } from "#/shared/auth";

/** @hime5 web.home.session.session-query */
export const sessionQuery = queryOptions({
  queryKey: ["session"],
  queryFn: () => authClient.getSession({ fetchOptions: { throw: true } }),
});
