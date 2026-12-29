import { Package } from "lucide-react";
import { materialSymbol } from "@/data/activityCards";
import { symbolSrc } from "@/data/symbols";

/** “You will need” as small picture chips. */
export function MaterialChips({ items }: { items: string[] }) {
  return (
    <div>
      <h3 className="font-semibold text-spruce-800">You will need</h3>
      <ul className="mt-2 flex flex-wrap gap-2">
        {items.map((item) => {
          const src = symbolSrc(materialSymbol(item));
          return (
            <li key={item} className="flex items-center gap-2 rounded-2xl border border-line bg-paper py-1.5 ps-1.5 pe-3 text-sm shadow-card">
              {src ? (
                // eslint-disable-next-line @next/next/no-img-element -- small local card, saved for offline use
                <img src={src} alt="" width={40} height={40} className="h-10 w-10 rounded-xl" />
              ) : (
                <span aria-hidden className="grid h-10 w-10 place-items-center rounded-xl bg-sage-100 text-spruce-700">
                  <Package className="h-5 w-5" />
                </span>
              )}
              <span>{item.replace(/\.$/, "")}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
