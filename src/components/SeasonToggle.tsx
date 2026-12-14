"use client";

import { Flower2, Leaf, Snowflake } from "lucide-react";
import { EFFECTS_EVENT, EFFECTS_KEY, useEffectsEnabled } from "@/components/SeasonalEffects";
import { seasonOf, tashkentDate } from "@/lib/season";

const ICONS = { winter: Snowflake, spring: Flower2, summer: Leaf, autumn: Leaf } as const;

/** Footer switch for the falling snow / petals / leaves -- remembered in this browser. */
export default function SeasonToggle({ label }: { label: string }) {
  const on = useEffectsEnabled();
  const season = seasonOf(tashkentDate().month);
  const Icon = ICONS[season];

  const toggle = () => {
    const next = !on;
    try {
      localStorage.setItem(EFFECTS_KEY, next ? "on" : "off");
    } catch {
      // storage blocked: the switch still works for this page view
    }
    window.dispatchEvent(new Event(EFFECTS_EVENT));
  };

  return (
    <button type="button" role="switch" aria-checked={on} onClick={toggle} className="inline-flex min-h-10 items-center gap-2 transition-colors hover:text-primary md:min-h-0">
      <Icon className={`h-4 w-4 ${season === "autumn" ? "text-amber-500" : season === "winter" ? "text-sky-400" : season === "spring" ? "text-pink-400" : "text-emerald-500"}`} strokeWidth={1.8} aria-hidden="true" />
      {label}
      <span aria-hidden="true" className={`relative h-4 w-7 rounded-full transition-colors ${on ? "bg-primary" : "bg-border"}`}>
        <span className={`absolute top-0.5 h-3 w-3 rounded-full bg-white shadow transition-all ${on ? "left-3.5" : "left-0.5"}`} />
      </span>
    </button>
  );
}
