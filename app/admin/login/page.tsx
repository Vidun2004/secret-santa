import type { Metadata } from "next";
import Link from "next/link";
import { LockKeyhole } from "lucide-react";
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
      <Card className="w-full max-w-sm border-gold/25 bg-cream text-pine-soft shadow-[0_30px_90px_-25px_rgba(0,0,0,0.8)]">
        <CardHeader className="items-center gap-3 text-center">
          <Logo className="size-12" />
          <div className="flex size-10 items-center justify-center rounded-full bg-santa-red text-cream">
            <LockKeyhole className="size-5" aria-hidden="true" />
          </div>
          <CardTitle className="text-2xl">Admin sign in</CardTitle>
          <CardDescription className="text-pine-soft/70">
            {companyName} Secret Santa
          </CardDescription>
        </CardHeader>

        <CardContent className="pb-6">
          <LoginForm />
          <p className="mt-4 text-center text-xs text-pine-soft/55">
            Not an admin?{" "}
            <Link href="/" className="underline underline-offset-4">
              Go back
            </Link>
          </p>
        </CardContent>
      </Card>
    </section>
  );
}
