import Link from "next/link";
import type * as React from "react";

type IntentLinkProps = Omit<
  React.ComponentProps<typeof Link>,
  "prefetch"
>;

/**
 * A video link that never prefetches while idle (so a page full of cards stays
 * quiet on first view) and stays a server component, which keeps the home route
 * from hydrating one client boundary per card. Navigation still happens through
 * the client router; only the eager prefetch is dropped.
 */
export function IntentLink({ href, ...props }: IntentLinkProps) {
  return <Link {...props} href={href} prefetch={false} />;
}
