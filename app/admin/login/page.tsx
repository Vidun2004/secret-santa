import type { Metadata } from "next";
import Link from "next/link";
import { Reveal } from "@/components/motion/reveal";
import { LoginForm } from "@/components/admin/login-form";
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
            <div className="space-y-1">
              <CardTitle className="text-3xl">Admin sign in</CardTitle>
              <CardDescription className="font-medium text-pine-soft/70">
                {companyName} Secret Santa
              </CardDescription>
            </div>
          </CardHeader>

          <CardContent className="px-6 pt-6 pb-8 sm:px-8">
            <LoginForm />
            <p className="mt-5 text-center text-xs font-medium text-pine-soft/60">
              Not an admin?{" "}
              <Link
                href="/"
                className="font-bold underline decoration-2 underline-offset-4 hover:text-pine-soft"
              >
                Go back
              </Link>
            </p>
          </CardContent>
        </Card>
      </Reveal>
    </section>
  );
}
