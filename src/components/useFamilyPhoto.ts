"use client";

import { useLocalStorage } from "@/lib/useLocalStorage";
import { useMedia } from "@/lib/mediaStore";

interface Item {
  symbol?: string;
  photo?: string;
}
interface Board {
  tasks?: Item[];
  rewards?: Item[];
  bigReward?: Item;
}

const isBoard = (v: unknown): v is Board | null => v === null || typeof v === "object";

/** The family’s own photo for a picture card, if they added one on the child board. Read only. */
export function useFamilyPhoto(symbolId: string | undefined): string | undefined {
  const [board] = useLocalStorage<Board | null>("homepath.board.config.v1", null, isBoard);
  const items = [...(board?.tasks ?? []), ...(board?.rewards ?? []), board?.bigReward];
  const ref = symbolId ? items.find((i) => i?.photo && i.symbol === symbolId)?.photo : undefined;
  const url = useMedia([ref]);
  return url(ref);
}
