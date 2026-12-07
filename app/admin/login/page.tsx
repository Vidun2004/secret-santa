import type { Metadata } from "next";
import Link from "next/link";
import { LockKeyhole } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { LoginForm } from "@/components/admin/login-form";
import { Logo } from "@/components/theme/logo";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { companyName } from "@/lib/config";

export const metadata: Metadata = {
  title: "Admin sign in",
};

export default function AdminLoginPage() {
  return (
    <section className="flex flex-1 items-center justify-center px-4 py-16">
      <Reveal className="w-full max-w-sm">
        <Card className="w-full bg-cream text-pine-soft">
          <CardHeader className="items-center gap-4 px-6 pt-8 pb-0 text-center sm:px-8">
            <div className="rounded-2xl border-2 border-ink bg-white p-2 shadow-[4px_4px_0px_0px_var(--ink)]"><Logo className="size-12" /></div>
            <div className="flex size-12 items-center justify-center rounded-xl border-2 border-ink bg-gold text-pine-soft shadow-[3px_3px_0px_0px_var(--ink)]">
              <LockKeyhole className="size-5" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <CardTitle className="text-3xl">Admin sign in</CardTitle>
              <CardDescription className="font-medium text-pine-soft/70">{companyName} Secret Santa</CardDescription>
            </div>
          </CardHeader>

          <CardContent className="px-6 pt-6 pb-8 sm:px-8">
            <LoginForm />
            <p className="mt-5 text-center text-xs font-medium text-pine-soft/60">
              Not an admin?{" "}
              <Link href="/" className="font-bold underline decoration-2 underline-offset-4 hover:text-pine-soft">Go back</Link>
            </p>
          </CardContent>
        </Card>
      </Reveal>
    </section>
  );
}
