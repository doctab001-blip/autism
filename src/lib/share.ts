import { downloadTextFile } from "@/lib/csv";
import { isNative, shareTextFile } from "@/lib/native";

/** Opens the device's share sheet; falls back to saving a file. Returns a message for the screen. */
export async function shareReport(filename: string, text: string): Promise<string> {
  const title = "Autism Plan summary";
  try {
    if (isNative()) {
      await shareTextFile(filename, text, title);
      return "";
    }
    if (navigator.share) {
      const file = new File([text], filename, { type: "text/plain" });
      await navigator.share(navigator.canShare?.({ files: [file] }) ? { title, files: [file] } : { title, text });
      return "";
    }
  } catch (error) {
    if (error instanceof Error && /abort|cancel/i.test(`${error.name} ${error.message}`)) return "";
  }
  downloadTextFile(filename, text, "text/plain;charset=utf-8");
  return "Sharing isn’t available here, so the report was saved as a file.";
}
