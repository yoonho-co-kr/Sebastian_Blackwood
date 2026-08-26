"use client";

import { useState } from "react";

type Props = {
  kind: "character" | "evidence";
  index: number;
  label: string;
  gender?: "male" | "female";
  className?: string;
};

export function ArchivePhoto({ kind, index, label, gender = "male", className = "" }: Props) {
  const [open, setOpen] = useState(false);
  const columns = kind === "character" ? 4 : 3;
  const rows = kind === "character" ? 2 : 3;
  const column = index % columns;
  const row = Math.floor(index / columns);
  const x = (column / (columns - 1)) * 100;
  const y = (row / (rows - 1)) * 100;

  const style = {
    backgroundImage: `url(/images/${kind === "character" ? `blackwood-characters-${gender}.png` : "blackwood-evidence.jpg"})`,
    backgroundSize: `${columns * 100}% ${rows * 100}%`,
    backgroundPosition: `${x}% ${y}%`,
  };

  return <>
    <button type="button" onClick={event => { event.preventDefault(); event.stopPropagation(); setOpen(true) }} aria-label={`${label} — enlarge image`} className={`archive-photo block overflow-hidden cursor-zoom-in ${className}`} style={style}/>
    {open&&<div role="dialog" aria-modal="true" aria-label={label} onClick={() => setOpen(false)} className="fixed inset-0 z-[80] bg-black/85 p-5 grid place-items-center">
      <div className="w-full max-w-xl">
        <div onClick={event => event.stopPropagation()} role="img" aria-label={label} className={`archive-photo w-full ${kind==="character"?"aspect-[4/5]":"aspect-[4/3]"}`} style={style}/>
        <div className="flex items-center justify-between bg-[#171714] text-white px-4 py-3">
          <span className="serif text-lg">{label}</span>
          <button type="button" onClick={() => setOpen(false)} className="text-sm uppercase tracking-wider px-3 py-1 border border-white/40">Close</button>
        </div>
      </div>
    </div>}
  </>;
}
