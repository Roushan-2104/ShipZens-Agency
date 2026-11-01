import type { Metadata } from "next";
import { Flightmark } from "@/components/brand/Flightmark";
import { Logo } from "@/components/brand/Logo";

export const metadata: Metadata = {
  title: "Brand kit",
  robots: { index: false, follow: false },
};

const files = [
  "logo-horizontal-ink.svg",
  "logo-stacked-ink.svg",
  "wordmark-ink.svg",
  "flightmark-ink.svg",
  "flightmark-outline.svg",
  "avatar-ink.svg",
  "avatar-porcelain.svg",
];

const tile = "grid min-h-[260px] place-items-center p-8";
const ruled = "border border-[var(--color-rule)]";

/** Internal brand sheet: every logo variant, the components and the exported files side by side. */
export default function BrandPage() {
  return (
    <main className="studio-editorial min-h-screen p-12">
      <h1 className="mb-8 text-[0.875rem] font-medium text-ink-2">Shipzens brand kit</h1>

      <section className="mb-6 grid grid-cols-2 gap-6">
        <div className={`${tile} ${ruled} min-h-[280px] p-12`}>
          <Logo className="h-auto w-4/5" />
        </div>
        <div className={`${tile} studio-flight min-h-[280px] p-12`}>
          <Logo className="h-auto w-4/5" />
        </div>
      </section>

      <section className="mb-6 grid grid-cols-4 gap-6">
        <div className={`${tile} ${ruled}`}>
          <Logo layout="stacked" className="h-auto w-[70%]" />
        </div>
        <div className={`${tile} studio-flight text-lime`}>
          <Flightmark className="h-auto w-[140px]" />
        </div>
        <div className={`${tile} bg-graphite text-atmosphere`}>
          <Flightmark variant="outline" className="h-auto w-[140px]" />
        </div>
        <div className={`${ruled} flex min-h-[260px] items-center justify-center gap-5 p-8`}>
          {[16, 24, 32, 48, 64].map((s) => (
            <Flightmark key={s} style={{ width: s, height: s }} />
          ))}
        </div>
      </section>

      <section className="studio-flight mb-6 flex items-center justify-between px-8 py-5">
        <Logo className="h-[22px] w-auto" />
        <ul className="flex gap-8 text-[0.875rem] text-steel" role="list">
          <li>Work</li>
          <li>Capabilities</li>
          <li>Lab</li>
          <li>About</li>
        </ul>
      </section>

      <h2 className="mb-4 mt-10 text-[0.8125rem] font-medium text-ink-2">Exported files in /public/brand</h2>
      <section className="grid grid-cols-4 gap-6">
        {files.map((f) => (
          <figure key={f} className={`${ruled} m-0 p-6`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/brand/${f}`} alt={`Shipzens ${f.replace(".svg", "").replace(/-/g, " ")}`} className="h-[120px] w-full object-contain" />
            <figcaption className="type-meta mt-3 text-muted">{f}</figcaption>
          </figure>
        ))}
      </section>
    </main>
  );
}
