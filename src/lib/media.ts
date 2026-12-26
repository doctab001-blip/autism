/** Small browser helpers for the child board: photos, recorded voices and speech. Nothing leaves the device. */

const MAX_PHOTO_PX = 320;

/** Shrinks a chosen photo to a small JPEG so many pictures fit in local storage. */
export async function photoToDataUrl(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, MAX_PHOTO_PX / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL("image/jpeg", 0.72);
}

const VOICE_TYPES = ["audio/webm;codecs=opus", "audio/mp4", "audio/webm", "audio/ogg;codecs=opus"];

export interface VoiceRecording {
  /** Stops early; the promise from `result` then resolves with what was captured. */
  stop: () => void;
  result: Promise<string>;
}

/** Records up to `maxMs` from the microphone and returns it as a data URL. Asks permission first. */
export async function recordVoice(maxMs = 4000): Promise<VoiceRecording> {
  if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
    throw new Error("Recording is not available in this browser.");
  }
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const mimeType = VOICE_TYPES.find((t) => MediaRecorder.isTypeSupported(t));
  const recorder = new MediaRecorder(stream, mimeType ? { mimeType, audioBitsPerSecond: 24000 } : undefined);
  const chunks: Blob[] = [];
  recorder.ondataavailable = (e) => e.data.size > 0 && chunks.push(e.data);
  const result = new Promise<string>((resolve, reject) => {
    recorder.onstop = () => {
      stream.getTracks().forEach((t) => t.stop());
      const blob = new Blob(chunks, { type: recorder.mimeType || "audio/webm" });
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error("Could not read the recording."));
      reader.readAsDataURL(blob);
    };
    recorder.onerror = () => reject(new Error("Recording failed."));
  });
  recorder.start();
  const timer = window.setTimeout(() => recorder.state === "recording" && recorder.stop(), maxMs);
  return {
    stop: () => {
      window.clearTimeout(timer);
      if (recorder.state === "recording") recorder.stop();
    },
    result,
  };
}

let current: HTMLAudioElement | null = null;

/** Plays a recorded voice if there is one; otherwise reads the label aloud in a calm voice. */
export function say(label: string, voice?: string): void {
  window.speechSynthesis?.cancel();
  current?.pause();
  if (voice) {
    current = new Audio(voice);
    void current.play().catch(() => undefined);
    return;
  }
  if (!("speechSynthesis" in window) || !label.trim()) return;
  const utterance = new SpeechSynthesisUtterance(label);
  // Prefer a voice installed on the device, so speech also works with no connection.
  const local = window.speechSynthesis.getVoices().find((v) => v.localService && v.lang.startsWith("en"));
  if (local) utterance.voice = local;
  utterance.rate = 0.85;
  utterance.pitch = 1;
  utterance.volume = 0.9;
  window.speechSynthesis.speak(utterance);
}
