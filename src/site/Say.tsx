import { useRef, type ReactNode } from "react";
import { useShown } from "./util";

/* Every section says its line, then explains it. The pencil note
   above it is the section's place in the plan the first screen
   drew; the line is the voice; the paragraph is for anyone who
   would otherwise have to guess. */
export default function Say({
  note, say, sub, as: Tag = "h2", children,
}: {
  note?: string; say: string; sub?: string; as?: "h1" | "h2"; children?: ReactNode;
}) {
  const ref = useRef<HTMLElement | null>(null);
  const on = useShown(ref, 0.88);
  return (
    <header ref={ref} className={"sq" + (on ? " in" : "")}>
      <div className="sq-main">
        {note && <p className="sq-note">{note}</p>}
        <Tag className="sq-say"><span>{say}</span></Tag>
        {sub && <p className="sq-sub">{sub}</p>}
      </div>
      {children && <div className="sq-side">{children}</div>}
    </header>
  );
}
