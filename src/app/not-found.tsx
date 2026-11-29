"use client";

import { useCopy } from "@/i18n/locale";
import { Mountain } from "lucide-react";
import Link from "next/link";

export default function NotFound() {
  const copy = useCopy();
  return (
    <main className="mx-auto flex min-h-dvh max-w-lg flex-col justify-center px-5">
      <span className="grid h-14 w-14 place-items-center rounded-full bg-white shadow-card">
        <Mountain size={22} />
      </span>
      <h1 className="mt-5 text-3xl font-semibold">{copy.notFoundTitle}</h1>
      <Link href="/" className="mt-6 inline-flex h-13 w-fit items-center rounded-full bg-ink px-6 text-sm font-semibold text-white">
        {copy.notFoundBack}
      </Link>
    </main>
  );
}
