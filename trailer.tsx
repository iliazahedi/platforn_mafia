import { useEffect, useState } from "react";
import { Portrait } from "./cinema";
import { cues } from "./perform";
import { games, f } from "./fa";
const reels = [
  [
    [3, "یک ردپا در کوچه"],
    [0, "یک فرمان در تاریکی"],
    [2, "چه کسی تا صبح زنده می‌ماند؟"],
  ],
  [
    [81, "رأی‌ها را بشمار"],
    [82, "پشت هر وعده، یک راز"],
    [83, "کرسی آخر به چه کسی می‌رسد؟"],
  ],
  [
    [64, "فالگیر دو نشانه می‌بیند"],
    [67, "کلاغ‌بان از مرگ می‌پرسد"],
    [80, "پیش از طلوع، ایمپ را پیدا کن"],
  ],
] as const;
export function Trailer({ g, skip }: { g: number; skip: () => void }) {
  const [j, set] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => set((k) => Math.min(2, k + 1)), 2900);
    return () => clearInterval(timer);
  }, []);
  const [id, label] = reels[g][j],
    cue = id < 59 ? undefined : id - 59;
  return (
    <button
      className={"teaser reel reel" + g}
      onClick={skip}
      aria-label="رد کردن تیزر"
    >
      <Portrait key={id} i={cue === undefined ? id : cues[cue][0]} cue={cue} />
      <span className="reelTitle">{games[g]}</span>
      <span className="reelLine" key={j + "line"}>
        {label}
      </span>
      <span className="reelSkip">رد کردن · {f(j + 1)} / ۳</span>
    </button>
  );
}
