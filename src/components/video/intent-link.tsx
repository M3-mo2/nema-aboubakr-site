"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type IntentLinkProps = Omit<
  React.ComponentProps<typeof Link>,
  "prefetch" | "onMouseEnter" | "onFocus"
>;

/**
 * A video link that never prefetches while idle (so a page full of cards stays
 * quiet on first view) but warms the destination on hover, keyboard focus or
 * touch intent. Rendered as a real anchor by `next/link`.
 */
export function IntentLink({ href, ...props }: IntentLinkProps) {
  const router = useRouter();

  const prefetch = React.useCallback(() => {
    if (typeof href === "string") router.prefetch(href);
    else if (href && "pathname" in href && href.pathname) {
      router.prefetch(href.pathname);
    }
  }, [href, router]);

  return (
    <Link
      {...props}
      href={href}
      prefetch={false}
      onMouseEnter={prefetch}
      onFocus={prefetch}
      onTouchStart={prefetch}
    />
  );
}
