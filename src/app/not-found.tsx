import Link from "next/link";
import { NotFoundCopy } from "@/components/NotFoundCopy";
import { PixelField } from "@/components/PixelField";
import { site } from "@/content/site";

export default function NotFound() {
  return (
    <main className="relative flex min-h-svh flex-col overflow-hidden bg-paper text-ink">
      <div className="wrap flex items-center justify-between pt-3 sm:pt-4">
        <Link href="/" className="rounded-full border border-line px-4 py-2.5 text-[17px] font-medium">
          {site.name}
          <sup className="text-[10px] text-tomato">®</sup>
        </Link>
      </div>

      <div aria-hidden className="mt-[clamp(32px,6vh,72px)] h-[clamp(72px,12vw,140px)]">
        <PixelField variant="band" seed={404} />
      </div>

      <div className="wrap grid flex-1 grid-cols-12 items-end gap-x-6 gap-y-10 pb-[clamp(32px,6vh,72px)]">
        <p
          aria-hidden
          className="col-span-12 text-[clamp(160px,30vw,440px)] leading-[0.8] font-light tracking-[-0.07em] lg:col-span-7"
        >
          4<em className="font-serif tracking-[-0.03em] text-tomato">0</em>4
        </p>
        <NotFoundCopy />
      </div>
    </main>
  );
}
