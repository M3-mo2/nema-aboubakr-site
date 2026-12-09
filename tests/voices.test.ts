import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Voices } from "@/components/sections/voices";

const GRATITUDE_AUTHORS = [
  "@abeeralzain3901",
  "@LeilaLily-w4b",
  "@smahsmah2528",
  "@asd_allh",
  "@AmalAbdallah-ss6jn",
  "@badrashraf3329",
  "@mero1-r9s",
  "@savourysweet",
  "@OmarEslam-nf3jv",
];

const REMOVED_AUTHORS = ["@rosihm3319", "@AHMEDNABAWY-n8z"];

function renderVoices(): string {
  return renderToStaticMarkup(
    React.createElement(Voices, { locale: "ar" }),
  );
}

describe("voices section", () => {
  it("renders exactly the gratitude allowlist", () => {
    const html = renderVoices();
    const cards = html.split("<figure").slice(1);

    expect(cards).toHaveLength(GRATITUDE_AUTHORS.length);
    expect(
      cards.map(
        (card) =>
          card.match(/dir="ltr">([^<]+)<\/p>/)?.[1]?.trim() ?? "",
      ),
    ).toEqual(GRATITUDE_AUTHORS);

    for (const removed of REMOVED_AUTHORS) {
      expect(html).not.toContain(removed);
    }
  });

  it("shows the author and like count on every card", () => {
    const cards = renderVoices().split("<figure").slice(1);

    cards.forEach((card, index) => {
      expect(card).toContain(GRATITUDE_AUTHORS[index]);
      expect(card).toMatch(/aria-label="\d+ إعجاب"/);
      expect(card).toMatch(/tabular-nums[^>]*>\d+</);
    });
  });
});
