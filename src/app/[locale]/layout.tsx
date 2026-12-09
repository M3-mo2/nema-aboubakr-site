import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import Script from "next/script";
import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { dir, isLocale, locales, t } from "@/lib/i18n";
import { SITE_URL } from "@/lib/seo";
import "../globals.css";
import "../fonts.css";

const themeScript = `(function(){try{var s=localStorage.getItem('theme');var d=s==='dark'||((s===null||s==='system')&&window.matchMedia('(prefers-color-scheme: dark)').matches);var e=document.documentElement;e.classList.toggle('dark',d);e.style.colorScheme=d?'dark':'light';}catch(e){}
function header(){var h=document.querySelector('[data-testid="site-header"]');if(!h)return;var on=function(){h.dataset.scrolled=window.scrollY>24?'true':'false';};on();window.addEventListener('scroll',on,{passive:true});}
if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',header,{once:true});}else{header();}})();`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: "Nema Aboubakr",
  title: {
    default: "نعمة أبو بكر — المطبخ قلب البيت",
    template: "%s",
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f1e6" },
    { media: "(prefers-color-scheme: dark)", color: "#1c1815" },
  ],
};

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale;
  const isArabic = locale === "ar";

  return (
    <html
      lang={locale}
      dir={dir(locale)}
      suppressHydrationWarning
    >
      <body>
        <link rel="preconnect" href="https://i.ytimg.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://i.ytimg.com" />
        <link
          rel="preconnect"
          href="https://yt3.googleusercontent.com"
          crossOrigin="anonymous"
        />
        <link rel="dns-prefetch" href="https://yt3.googleusercontent.com" />
        {isArabic ? (
          <>
            <link
              rel="preload"
              as="font"
              type="font/woff2"
              href="/fonts/aref-ruqaa-arabic-700.woff2"
              crossOrigin="anonymous"
            />
            <link
              rel="preload"
              as="font"
              type="font/woff2"
              href="/fonts/plex-arabic-400.woff2"
              crossOrigin="anonymous"
            />
            <link
              rel="preload"
              as="font"
              type="font/woff2"
              href="/fonts/aref-ruqaa-latin-700.woff2"
              crossOrigin="anonymous"
            />
            <link
              rel="preload"
              as="font"
              type="font/woff2"
              href="/fonts/plex-latin-400.woff2"
              crossOrigin="anonymous"
            />
          </>
        ) : (
          <>
            <link
              rel="preload"
              as="font"
              type="font/woff2"
              href="/fonts/plex-latin-400.woff2"
              crossOrigin="anonymous"
            />
            <link
              rel="preload"
              as="font"
              type="font/woff2"
              href="/fonts/plex-latin-600.woff2"
              crossOrigin="anonymous"
            />
          </>
        )}
        <Script
          id="nema-theme-init"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{ __html: themeScript }}
        />
        <a href="#main" className="skip-link">
          {t(locale, "nav.skip")}
        </a>
        <SiteHeader locale={locale} />
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <SiteFooter locale={locale} />
      </body>
    </html>
  );
}
