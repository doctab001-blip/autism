"use client";

import { useMedia } from "@/lib/mediaStore";
import { useLocalStorage } from "@/lib/useLocalStorage";

interface Item {
  label?: string;
  symbol?: string;
  voice?: string;
}
interface Board {
  tasks?: Item[];
  rewards?: Item[];
  bigReward?: Item;
  sound?: boolean;
}

const isBoard = (v: unknown): v is Board | null => v === null || typeof v === "object";

/**
 * What activities borrow from the child board, read only: the “Sound off” choice,
 * and any voice the family recorded for the same picture card.
 */
export function useBoardPrefs(symbolId: string | undefined) {
  const [board] = useLocalStorage<Board | null>("homepath.board.config.v1", null, isBoard);
  const items = [...(board?.tasks ?? []), ...(board?.rewards ?? []), board?.bigReward];
  const item = symbolId ? items.find((i) => i?.voice && i.symbol === symbolId) : undefined;
  const url = useMedia([item?.voice]);
  const voice = url(item?.voice);
  return {
    sound: board?.sound !== false,
    recording: item && voice ? { label: item.label ?? "", voice } : undefined,
  };
}
