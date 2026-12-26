import type { Metadata, Viewport } from "next";
import { Fraunces, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { ReminderScheduler } from "@/components/ReminderScheduler";
import { ServiceWorkerRegister } from "@/components/ServiceWorkerRegister";
import { ProfileProvider } from "@/context/ProfileContext";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});
const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});
const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "HomePath Autism: Parent-Led Clinical Therapy Portal",
    template: "%s · HomePath Autism",
  },
  description:
    "Educational, evidence-informed home support frameworks for autistic children (skill-building and communication access, not a cure), tailored to age group and DSM-5 support level. Data stays in your browser.",
  applicationName: "HomePath Autism",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://autism-nine-lac.vercel.app"),
  openGraph: {
    type: "website",
    siteName: "HomePath Autism",
    title: "HomePath Autism: Parent-Led Home Support",
    description:
      "Evidence-tiered, neurodiversity-affirming home support frameworks for autistic children.",
  },
  twitter: {
    card: "summary",
    title: "HomePath Autism: Parent-Led Home Support",
    description:
      "Evidence-tiered, neurodiversity-affirming home support frameworks for autistic children.",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#faf9f6",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${jakarta.variable} ${jetbrains.variable}`}>
      <body className="min-h-dvh antialiased">
        <ProfileProvider>{children}</ProfileProvider>
        <ReminderScheduler />
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
