import { TaskCard } from "./TaskCard";
import { heading } from "./theme";
import type { Level, Task } from "./types";

export function TaskGrid({
  tasks,
  done,
  level,
  kidName,
  imageFor,
  onStart,
}: {
  tasks: Task[];
  done: Set<string>;
  level: Level;
  kidName: string;
  imageFor: (image: string) => string | undefined;
  onStart: (task: Task) => void;
}) {
  return (
    <section aria-labelledby="tasks-heading">
      <h2 id="tasks-heading" className={`text-2xl ${heading}`}>{kidName}’s tasks</h2>
      <p className="mt-1" role="status">
        {tasks.filter((t) => done.has(t.id)).length} of {tasks.length} shown are done today.
      </p>
      {tasks.length ? (
        <ul className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              level={level}
              done={done.has(task.id)}
              image={imageFor(task.image)}
              kidName={kidName}
              onStart={() => onStart(task)}
            />
          ))}
        </ul>
      ) : (
        <p className="mt-3">No tasks in this pillar yet. A parent can add one below.</p>
      )}
    </section>
  );
}
