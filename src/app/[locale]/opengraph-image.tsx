import { ImageResponse } from "next/og";
import { channel } from "@/lib/content";
import { isLocale, type Locale } from "@/lib/i18n";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Nema Aboubakr — المطبخ قلب البيت";

export default async function OpengraphImage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : "ar";
  const isAr = locale === "ar";
  const name = channel.name[locale];
  const tagline = isAr
    ? "المطبخ قلب البيت"
    : "The kitchen is the heart of the home";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px",
          background:
            "radial-gradient(circle at 80% 15%, #d99a3d 0%, #a2401f 45%, #5c2212 100%)",
          color: "#fdf6ea",
          fontFamily: "serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 64,
              height: 64,
              borderRadius: 999,
              background: "rgba(253,246,234,0.18)",
              fontSize: 30,
            }}
          >
            ن
          </div>
          <div style={{ fontSize: 30, opacity: 0.9 }}>{channel.handle}</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 92, fontWeight: 700, lineHeight: 1.1 }}>
            {name}
          </div>
          <div style={{ fontSize: 46, color: "#ffd79a" }}>{tagline}</div>
          <div style={{ fontSize: 30, opacity: 0.85 }}>
            {isAr
              ? `${channel.subscribersLabel} مشترك · ${channel.videoCount} فيديو`
              : `${channel.subscribersLabel} subscribers · ${channel.videoCount} videos`}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: 26,
            opacity: 0.85,
          }}
        >
          <span>youtube.com/@nema.aboubakr</span>
          <span>نظام الطيبات · طعم البيت</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
