import Link from "next/link";

export default function NotFound() {
  return (
    <div className="section-shell flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <p className="font-display text-6xl font-bold text-primary">404</p>
      <h1 className="mt-4 font-display text-3xl font-bold text-foreground">
        الصفحة مش موجودة
      </h1>
      <p className="mt-2 text-muted-foreground">
        This page could not be found.
      </p>
      <Link
        href="/ar"
        className="mt-6 inline-flex rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground"
      >
        العودة للرئيسية
      </Link>
    </div>
  );
}
