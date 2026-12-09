"use client";

import * as React from "react";

/**
 * Keeps the sticky header's scroll-shrink behaviour without turning the whole
 * header (and its translations) into a client component.
 */
export function HeaderScroll() {
  React.useEffect(() => {
    const header = document.querySelector<HTMLElement>(
      '[data-testid="site-header"]',
    );
    if (!header) return;
    const onScroll = () => {
      header.dataset.scrolled = window.scrollY > 24 ? "true" : "false";
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return null;
}
