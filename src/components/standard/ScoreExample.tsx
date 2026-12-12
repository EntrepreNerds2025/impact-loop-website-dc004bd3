import { useState } from "react";
import { RotateCcw } from "lucide-react";
import s from "./Standard.module.css";

type Direction = "Growth" | "Neutral" | "Setback";

// Impact Loop Standard v1.0, sections 4.1–4.3. Only today's observation is editable.
const earlier = [
  { days: 10, rating: 4, direction: "Growth" },
  { days: 25, rating: 4, direction: "Growth" },
  { days: 50, rating: 2, direction: "Setback" },
  { days: 80, rating: 3, direction: "Neutral" },
] as const;

function exampleScore(rating: number, direction: Direction) {
  let total = 0;
  let weights = 0;
  for (const item of [{ rating, direction, days: 0 }, ...earlier]) {
    const weight = (item.direction === "Neutral" ? 0.5 : 1) * (0.5 ** (item.days / 30));
    total += weight * (item.direction === "Setback" ? 1 : item.rating);
    weights += weight;
  }
  return Math.round((total / weights) * 20);
}

const notes: Record<Direction, string> = {
  Growth: "They planned and led the warm-up for the younger group.",
  Neutral: "They helped set up the room as they usually do.",
  Setback: "They left before completing the task they agreed to lead.",
};

export default function ScoreExample() {
  const [rating, setRating] = useState(5);
  const [direction, setDirection] = useState<Direction>("Growth");
  const score = exampleScore(rating, direction);

  return (
    <section className={s.example} aria-label="Illustrative scoring example">
      <div className={s.topline}>
        <span>Sample data · Service</span>
        <button onClick={() => { setDirection("Growth"); setRating(5); }}><RotateCcw size={14} /> Reset</button>
      </div>
      <div className={s.score}>
        <output aria-label="Service score" aria-live="polite"><b key={score}>{score}</b><small> / 100</small></output>
        <span>5 observations<br />Developing evidence</span>
      </div>
      <div className={s.bar}><span style={{ width: score + "%" }} /></div>
      <fieldset>
        <legend>Change today’s observation</legend>
        <div className={s.buttons}>
          {(["Growth", "Neutral", "Setback"] as const).map(item => (
            <button aria-pressed={direction === item} onClick={() => setDirection(item)} key={item}>{item}</button>
          ))}
        </div>
      </fieldset>
      <p className={s.note} key={direction}>“{notes[direction]}”</p>
      <label htmlFor="rating">Staff rating <b>{direction === "Setback" ? "Fixed at 1" : rating + " of 5"}</b></label>
      <input type="range" min="1" max="5" step="1" value={direction === "Setback" ? 1 : rating}
        onChange={e => setRating(Number(e.currentTarget.value))} disabled={direction === "Setback"} id="rating" />
      <p className={s.help}>{direction === "Setback" ? "A setback counts as 1 at full weight." : direction === "Neutral" ?
        "A neutral observation receives half weight." : "A growth observation receives full weight."} Four earlier observations stay the same.</p>
      <details>
        <summary>View earlier observations</summary>
        {earlier.map(item => <p key={item.days}>{item.days} days ago · {item.direction} · {item.rating} of 5</p>)}
      </details>
    </section>
  );
}
