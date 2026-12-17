import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Aviso legal — Raster",
  alternates: { canonical: "/aviso-legal" },
  robots: { index: false },
};

export default function Page() {
  return <LegalPage title="Aviso legal" />;
}
