import { Gift, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { eventTitle } from "@/lib/config";

export default function Home() {
  return (
    <section className="relative flex flex-1 items-center justify-center overflow-hidden px-4 py-16 sm:py-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute left-1/2 top-0 size-[36rem] -translate-x-1/2 -translate-y-1/3 rounded-full bg-pine-soft/60 blur-3xl" />
        <div className="absolute -bottom-24 right-0 size-72 rounded-full bg-santa-red/10 blur-3xl" />
      </div>

      <Card className="relative w-full max-w-lg border-gold/25 bg-cream text-pine-soft shadow-[0_30px_90px_-25px_rgba(0,0,0,0.8)]">
        <CardHeader className="items-center gap-3 text-center">
          <div className="flex size-16 items-center justify-center rounded-full bg-santa-red text-cream shadow-lg shadow-black/25">
            <Gift className="size-8" aria-hidden="true" />
          </div>

          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-santa-red">
            {eventTitle}
          </p>

          <CardTitle className="text-3xl leading-tight text-balance sm:text-4xl">
            Something magical is on its way
          </CardTitle>

          <CardDescription className="max-w-sm text-pine-soft/70">
            The office Secret Santa is being wrapped up. Soon you will spin a
            carousel of mystery gifts and discover who you are Secret Santa for.
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col items-center gap-4 pb-8 text-center">
          <Badge className="h-8 gap-1.5 rounded-full bg-santa-red px-4 text-sm text-cream">
            <Sparkles className="size-4" aria-hidden="true" />
            Coming soon
          </Badge>
          <p className="text-xs text-pine-soft/55">Shh... keep it secret.</p>
        </CardContent>
      </Card>
    </section>
  );
}
