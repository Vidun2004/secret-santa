"use client";

import { useActionState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { loginAdmin, type LoginState } from "@/app/admin/login/actions";

export function LoginForm() {
  const [state, formAction, pending] = useActionState<LoginState, FormData>(
    loginAdmin,
    {},
  );

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="email" className="text-sm font-bold text-pine-soft">Email</Label>
        <Input id="email" name="email" type="email" autoComplete="email" placeholder="you@company.com" required className="h-11 bg-white" />
      </div>

      <div className="space-y-2">
        <Label htmlFor="password" className="text-sm font-bold text-pine-soft">Password</Label>
        <Input id="password" name="password" type="password" autoComplete="current-password" required className="h-11 bg-white" />
      </div>

      {state.error ? (
        <Alert variant="destructive">
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      ) : null}

      <Button type="submit" className="h-11 w-full text-[15px]" size="lg" disabled={pending}>
        {pending ? "Signing in..." : "Sign in"}
      </Button>
    </form>
  );
}
