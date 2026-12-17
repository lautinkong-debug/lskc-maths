"use client";

import { usePresentation } from "@/components/PresentationFrame";
import { errorsInMeasurementCopy as c } from "@/lib/copy";

/** The studio: one self-contained page, kept as the teacher wrote it. */
export const ERRORS_IN_MEASUREMENT_PAGE =
  "/studios/errors-in-measurement/index.html";

export default function ErrorsInMeasurement() {
  const presenting = usePresentation();
  return (
    <div>
      <iframe
        src={ERRORS_IN_MEASUREMENT_PAGE}
        title={c.frameTitle}
        allow="fullscreen"
        className={`border-grid block w-full rounded-md border ${presenting ? "h-[calc(100dvh-9rem)]" : "h-[min(82dvh,58rem)] min-h-[30rem]"}`}
      />
      {!presenting && <p className="text-pencil mt-3 text-sm">{c.tip}</p>}
    </div>
  );
}
