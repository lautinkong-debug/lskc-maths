"use client";

import { usePresentation } from "@/components/PresentationFrame";
import { mathsRallyCopy as c } from "@/lib/copy";

/** The built game: one self-contained page from games/maths-rally (see its DESIGN.md). */
export const MATHS_RALLY_PAGE = "/games/maths-rally/index.html";

export default function MathsRally() {
  const presenting = usePresentation();
  return (
    <div>
      <iframe
        src={MATHS_RALLY_PAGE}
        title={c.frameTitle}
        allow="fullscreen; screen-wake-lock; autoplay"
        className={`border-grid block w-full rounded-md border ${presenting ? "h-[calc(100dvh-9rem)]" : "h-[min(82dvh,58rem)] min-h-[30rem]"}`}
      />
      {!presenting && <p className="text-pencil mt-3 text-sm">{c.tip}</p>}
    </div>
  );
}
