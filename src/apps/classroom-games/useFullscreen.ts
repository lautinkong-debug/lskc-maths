"use client";

import { useEffect, useRef, useState } from "react";
import { classroomGamePlayerCopy as words } from "@/lib/copy";

/** Full screen for one stage element, with a message if the browser refuses. */
export function useFullscreen<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [full, setFull] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    const sync = () => setFull(document.fullscreenElement === ref.current);
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);
  async function toggle() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await ref.current?.requestFullscreen();
      setError("");
    } catch {
      setError(words.fullFailed);
    }
  }
  return { ref, full, error, toggle };
}
