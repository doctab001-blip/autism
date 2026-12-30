"use client";

import { useState, useRef } from "react";
import { uid } from "@/lib/id";
import { storeMedia, useMedia } from "@/lib/mediaStore";
import { useLocalStorage } from "@/lib/useLocalStorage";
import { useToday } from "@/lib/useToday";
import { DEFAULT_TASKS } from "./data";
import { ParentHubDrawer } from "./ParentHubDrawer";
import { PillarsFilterBar, type Filter } from "./PillarsFilterBar";
import { ReflectionJournal } from "./ReflectionJournal";
import { ReflectionModal, type Reflection } from "./ReflectionModal";
import {
  DEFAULT_KIDS, JOURNAL_KEY, KIDS_KEY, NO_ENTRIES, NO_RESETS, NO_TASKS, RESETS_KEY, TASKS_KEY,
  doneToday, isJournal, isKids, isResets, isTaskList, lastWeek,
} from "./storage";
import { TaskGrid } from "./TaskGrid";
import { ValuesHero } from "./ValuesHero";
import type { KidId, Task } from "./types";

export function ValuesApp({ missing }: { missing: string[] }) {
  const [kids, setKids] = useLocalStorage(KIDS_KEY, DEFAULT_KIDS, isKids);
  const [custom, setCustom] = useLocalStorage(TASKS_KEY, NO_TASKS, isTaskList);
  const [journal, setJournal] = useLocalStorage(JOURNAL_KEY, NO_ENTRIES, isJournal);
  const [resets, setResets] = useLocalStorage(RESETS_KEY, NO_RESETS, isResets);
  const [kid, setKid] = useState<KidId>("kid1");
  const [filter, setFilter] = useState<Filter>("all");
  const [active, setActive] = useState<Task | null>(null);
  const today = useToday();
  const saving = useRef(false);

  const tasks = [...DEFAULT_TASKS, ...custom];
  const media = useMedia([...custom.map((t) => t.image), ...journal.map((e) => e.image), ...journal.map((e) => e.voice)]);
  const imageFor = (image: string) => (missing.includes(image) ? undefined : media(image));
  const done = doneToday(journal, resets, kid, today);
  const mine = journal.filter((e) => e.kid === kid).sort((a, b) => b.at.localeCompare(a.at));
  const { name, level } = kids[kid];

  /** Closes the dialog, then puts focus back on the card it came from. */
  function close() {
    const id = active?.id;
    setActive(null);
    window.setTimeout(() => document.getElementById(`task-${id}`)?.focus(), 0);
  }

  async function save(task: Task, reflection: Reflection) {
    if (saving.current) return;
    saving.current = true;
    const voice = reflection.voice ? await storeMedia(reflection.voice) : undefined;
    saving.current = false;
    setJournal((all) => [
      ...all,
      {
        ...reflection,
        voice,
        id: uid(),
        kid,
        taskId: task.id,
        title: task.title,
        pillar: task.pillar,
        image: task.image,
        standIn: task.standIn,
        at: new Date().toISOString(),
        question: task.talkQuestion,
        level,
      },
    ]);
    close();
  }

  return (
    <div className="values-page space-y-5 rounded-[2rem] bg-[var(--values-bg,#FAF6F0)] p-3 text-[var(--values-ink,#3B2E26)] sm:p-5 print:p-0">
      <div className="space-y-5 print:hidden">
        <ValuesHero />
        <PillarsFilterBar
          filter={filter}
          onFilter={setFilter}
          kids={kids}
          kid={kid}
          onKid={setKid}
          onKidChange={(id, change) => setKids((all) => ({ ...all, [id]: { ...all[id], ...change } }))}
        />
        <TaskGrid
          tasks={tasks.filter((t) => filter === "all" || t.pillar === filter)}
          done={done}
          level={level}
          kidName={name}
          imageFor={imageFor}
          onStart={setActive}
        />
      </div>
      <ReflectionJournal key={kid} kidName={name} entries={mine} week={lastWeek(journal, kid, today)} imageFor={imageFor} voiceFor={media} />
      <ParentHubDrawer
        key={`hub-${kid}`}
        kidName={name}
        custom={custom}
        doneCount={done.size}
        onAdd={(task) => setCustom((all) => [...all, task])}
        onRemove={(id) => setCustom((all) => all.filter((t) => t.id !== id))}
        onReset={() => setResets((all) => ({ ...all, [kid]: new Date().toISOString() }))}
      />
      {active ? (
        <ReflectionModal task={active} kidName={name} firstStem={mine.length} onSave={(r) => void save(active, r)} onClose={close} />
      ) : null}
    </div>
  );
}
