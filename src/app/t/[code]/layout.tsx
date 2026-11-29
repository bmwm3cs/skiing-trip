import type { Metadata } from "next";
import type { ReactNode } from "react";
import { TripShell } from "@/components/trip-context";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: "Our trip",
};

export default async function TripLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  return <TripShell code={code}>{children}</TripShell>;
}
