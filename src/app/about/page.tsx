import type { Metadata } from "next";
import { AboutContent } from "./AboutContent";

export const metadata: Metadata = { title: "আমাদের কথা · About" };

export default function AboutPage() {
  return <AboutContent />;
}
