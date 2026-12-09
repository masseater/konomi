import type { MutationStatus } from "@tanstack/react-query";
import type { ReactNode } from "react";

import { Button } from "#/shared/ui/button";

/** @hime5 web.mcp-consent.consent-actions.scope */
const SCOPE = "見た・聴いた・高評価した記録を読むことを許可する";
/** @hime5 web.mcp-consent.consent-actions.allow */
const ALLOW = "許可する";
/** @hime5 web.mcp-consent.consent-actions.deny */
const DENY = "拒否する";
/** @hime5 web.mcp-consent.consent-actions.failed */
const FAILED = "許可できませんでした";

export const ConsentActions = ({
  status,
  onAllow,
  onDeny,
}: Readonly<{
  status: MutationStatus;
  onAllow: () => void;
  onDeny: () => void;
}>): ReactNode => {
  const locked = status === "pending" || status === "success";
  return (
    <>
      <p>{SCOPE}</p>
      <div className="flex gap-3">
        <Button disabled={locked} onClick={onAllow}>
          {ALLOW}
        </Button>
        <Button variant="outline" disabled={locked} onClick={onDeny}>
          {DENY}
        </Button>
      </div>
      {status === "error" && (
        <p role="alert" className="text-destructive text-sm">
          {FAILED}
        </p>
      )}
    </>
  );
};
