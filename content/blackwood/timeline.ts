import type { Localized } from "./types";

export type TimelineEvent =
  | { key: string; minute: number; demoSecond: number; kind: "evidence"; evidenceId: string; targetSlug?: string }
  | { key: string; minute: number; demoSecond: number; kind: "message"; message: Localized }
  | { key: string; minute: number; demoSecond: number; kind: "status"; status: "active" | "final_accusation" };

export const autoTimeline: TimelineEvent[] = [
  { key: "incident", minute: 0, demoSecond: 0, kind: "status", status: "active" },
  { key: "opening-message", minute: 1, demoSecond: 2, kind: "message", message: { en: "If you are all together, there is something you should see.", me: "Ako ste svi na okupu, postoji nešto što treba da vidite." } },
  { key: "e00", minute: 3, demoSecond: 5, kind: "evidence", evidenceId: "e00" },
  { key: "e01", minute: 9, demoSecond: 9, kind: "evidence", evidenceId: "e01" },
  { key: "motives", minute: 18, demoSecond: 13, kind: "message", message: { en: "Every person at that table had a reason to want Sebastian silent.", me: "Svaka osoba za tim stolom imala je razlog da želi Sebastianovu tišinu." } },
  { key: "e02", minute: 28, demoSecond: 17, kind: "evidence", evidenceId: "e02" },
  { key: "case-lies", minute: 38, demoSecond: 21, kind: "message", message: { en: "More than one person lied about opening the case.", me: "Više od jedne osobe lagalo je o otvaranju torbe." } },
  { key: "e03", minute: 46, demoSecond: 25, kind: "evidence", evidenceId: "e03" },
  { key: "e04", minute: 58, demoSecond: 29, kind: "evidence", evidenceId: "e04" },
  { key: "helena", minute: 68, demoSecond: 33, kind: "message", message: { en: "Helena, how real was Sebastian's heart condition?", me: "Helena, koliko je stvarno bilo Sebastianovo srčano oboljenje?" } },
  { key: "e05", minute: 76, demoSecond: 37, kind: "evidence", evidenceId: "e05" },
  { key: "e06", minute: 88, demoSecond: 41, kind: "evidence", evidenceId: "e06" },
  { key: "e07", minute: 94, demoSecond: 43, kind: "evidence", evidenceId: "e07", targetSlug: "mara" },
  { key: "e08", minute: 98, demoSecond: 45, kind: "evidence", evidenceId: "e08" },
  { key: "final-warning", minute: 104, demoSecond: 49, kind: "message", message: { en: "Your conclusions will soon be sealed. Decide which facts form one unbroken chain.", me: "Vaši zaključci će uskoro biti zapečaćeni. Odlučite koje činjenice čine neprekinut lanac." } },
  { key: "final", minute: 110, demoSecond: 53, kind: "status", status: "final_accusation" },
];
