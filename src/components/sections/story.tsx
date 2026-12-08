import Image from "next/image";
import { Flame, Heart, Leaf, Quote } from "lucide-react";
import { channel } from "@/lib/content";
import { t, type Locale, type MessageKey } from "@/lib/i18n";
import { SectionHeading } from "@/components/sections/section-heading";

const VALUES: {
  icon: typeof Flame;
  title: MessageKey;
  body: MessageKey;
}[] = [
  { icon: Flame, title: "story.value.nafas.title", body: "story.value.nafas.body" },
  {
    icon: Leaf,
    title: "story.value.simplicity.title",
    body: "story.value.simplicity.body",
  },
  {
    icon: Heart,
    title: "story.value.home.title",
    body: "story.value.home.body",
  },
];

export function Story({ locale }: { locale: Locale }) {
  const description =
    locale === "ar" ? channel.descriptionAr : channel.descriptionEn;

  return (
    <section className="relative border-y border-border/40">
      <div className="section-shell py-16 sm:py-20">
        <SectionHeading
          eyebrow={t(locale, "section.story.subtitle")}
          title={t(locale, "section.story.title")}
        />

        <figure className="glass relative overflow-hidden rounded-[28px] p-8 sm:p-12">
          <div
            className="absolute -end-10 -top-10 size-48 rounded-full bg-saffron/20 blur-3xl"
            aria-hidden="true"
          />
          <Quote
            className="pointer-events-none absolute -top-4 end-2 size-28 text-saffron/[0.08] rtl:-scale-x-100"
            aria-hidden="true"
          />
          <blockquote className="relative font-body text-[24px] font-semibold leading-[1.6] text-foreground">
            {description}
          </blockquote>
          <figcaption className="relative mt-6 flex items-center gap-3">
            <Image
              src={channel.avatar}
              alt={channel.name[locale]}
              width={48}
              height={48}
              className="size-12 rounded-full border border-border object-cover"
            />
            <div>
              <p className="font-semibold text-foreground">
                {channel.name[locale]}
              </p>
              <p className="text-sm text-muted-foreground" dir="ltr">
                {channel.handle}
              </p>
            </div>
          </figcaption>
        </figure>

        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {VALUES.map(({ icon: Icon, title, body }) => (
            <div
              key={title}
              className="rounded-[24px] border border-[color:var(--glass-border)] bg-[color:var(--glass-bg)] p-6 shadow-sm"
            >
              <span className="inline-flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-display text-xl font-bold text-foreground">
                {t(locale, title)}
              </h3>
              <p
                className={
                  body === "story.value.nafas.body"
                    ? "mt-2 font-body text-[15px] font-medium leading-relaxed text-foreground/85 sm:text-base"
                    : "mt-2 font-body text-[15px] leading-relaxed text-muted-foreground"
                }
              >
                {t(locale, body)}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
