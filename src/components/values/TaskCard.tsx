import { TaskImage } from "./TaskImage";
import { heading, panel, primary } from "./theme";
import { pillarLabel, type Level, type Task } from "./types";

export function TaskCard({
  task,
  level,
  done,
  image,
  kidName,
  onStart,
}: {
  task: Task;
  level: Level;
  done: boolean;
  image?: string;
  kidName: string;
  onStart: () => void;
}) {
  return (
    <li className={`${panel} flex flex-col ${done ? "border-2 !border-[var(--values-sage,#4F775A)]" : ""}`}>
      <TaskImage key={image} src={image} standIn={task.standIn} label={task.title} />
      <p className="mt-3 flex flex-wrap gap-2 text-sm font-semibold">
        <span className="rounded-full border-2 border-[var(--values-terracotta,#C86446)] px-3 py-0.5">{pillarLabel(task.pillar)}</span>
        <span className="rounded-full bg-[#fbe9d0] px-3 py-0.5">About {task.minutes} min</span>
      </p>
      <h3 className={`mt-2 text-xl ${heading}`}>{task.title}</h3>
      <p className="mt-1">
        <strong>Why:</strong> {task.why}
      </p>
      <p className="mt-2 rounded-2xl bg-[var(--values-bg,#FAF6F0)] p-3">
        <strong>{level === "starter" ? "Starter" : "Independent"}:</strong> {task.ageStretch[level]}
      </p>
      {task.safety ? (
        <p className="mt-2 rounded-2xl border-2 border-[var(--values-terracotta,#C86446)] bg-white p-3 font-semibold">
          <span aria-hidden>⚠ </span>Safety: {task.safety}
        </p>
      ) : null}
      <details className="mt-2">
        <summary className="min-h-11 cursor-pointer py-2 font-semibold">How and why it works</summary>
        {task.steps.length ? (
          <ol className="list-decimal space-y-1 ps-5">
            {task.steps.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
        ) : null}
        <p className="mt-3">
          <strong>If</strong> {task.causeEffect.ifIDo}, <strong>then</strong> {task.causeEffect.then}.
        </p>
        <p className="mt-2">
          <strong>Beyond me:</strong> {task.realWorldTransfer}
        </p>
      </details>
      <div className="mt-auto pt-3">
        {done ? (
          <p id={`task-${task.id}`} tabIndex={-1} className="min-h-12 rounded-full bg-[#e6efe8] px-4 py-3 text-center font-semibold">
            ✓ Done today by {kidName}
          </p>
        ) : (
          <button id={`task-${task.id}`} type="button" className={`${primary} w-full`} onClick={onStart}>
            Do &amp; Reflect<span className="sr-only">: {task.title}</span>
          </button>
        )}
      </div>
    </li>
  );
}
