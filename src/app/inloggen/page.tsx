import type { Metadata } from "next";
import Link from "next/link";
import { AuthKader } from "@/components/auth-velden";
import { InlogForm } from "./inlog-form";

export const metadata: Metadata = { title: "Inloggen" };

export default function Inloggen() {
  return (
    <AuthKader titel="Inloggen">
      <InlogForm />
      <p className="mt-6 text-sm text-leisteen">
        Nog geen klant?{" "}
        <Link href="/#offerte" className="text-curve underline underline-offset-2">
          Vraag een offerte aan
        </Link>
        .
      </p>
    </AuthKader>
  );
}
