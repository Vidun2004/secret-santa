"use client";

import {
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  useTransition,
} from "react";
import { useRouter } from "next/navigation";
import {
  Dices,
  Gift,
  ListChecks,
  LockKeyhole,
  Shuffle,
  Trash2,
  TriangleAlert,
  UserRound,
} from "lucide-react";
import {
  resetDraw,
  startDraw,
  type DrawActionState,
} from "@/lib/actions/admin-draw";
import type { DrawAssignment, DrawParticipant } from "@/lib/db/draw";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type ForcedPair = {
  giverId: string;
  receiverId: string;
};

const STORAGE_KEY = "secret-santa:forced-pairs";

const storageListeners = new Set<() => void>();

function subscribeToStorage(callback: () => void) {
  storageListeners.add(callback);
  const onStorage = () => callback();
  window.addEventListener("storage", onStorage);

  return () => {
    storageListeners.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
}

function getStoredRaw() {
  if (typeof window === "undefined") return "";

  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? "";
  } catch {
    return "";
  }
}

function getServerStoredRaw() {
  return "";
}

function writeStoredPairs(pairs: ForcedPair[]) {
  try {
    if (pairs.length === 0) {
      window.localStorage.removeItem(STORAGE_KEY);
    } else {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(pairs));
    }
  } catch {
    // Private browsing may block localStorage. The in-memory plan still works.
  }

  storageListeners.forEach((listener) => listener());
}

function readStoredPairs(
  raw: string,
  participants: DrawParticipant[],
): ForcedPair[] {
  if (!raw) return [];

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    const byId = new Map(participants.map((participant) => [participant.id, participant]));
    const seenGivers = new Set<string>();
    const seenReceivers = new Set<string>();
    const result: ForcedPair[] = [];

    for (const entry of parsed) {
      if (
        typeof entry !== "object" ||
        entry === null ||
        typeof (entry as ForcedPair).giverId !== "string" ||
        typeof (entry as ForcedPair).receiverId !== "string"
      ) {
        continue;
      }

      const { giverId, receiverId } = entry as ForcedPair;
      if (
        !byId.has(giverId) ||
        !byId.has(receiverId) ||
        giverId === receiverId ||
        seenGivers.has(giverId) ||
        seenReceivers.has(receiverId)
      ) {
        continue;
      }

      seenGivers.add(giverId);
      seenReceivers.add(receiverId);
      result.push({ giverId, receiverId });
    }

    return result;
  } catch {
    return [];
  }
}

function formatDateTime(value: string) {
  return new Date(value).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export function DrawManager({
  drawStatus,
  drawnAt,
  participants,
  activeParticipants,
  assignments,
  revealedCount,
}: {
  drawStatus: "open" | "drawn";
  drawnAt: string | null;
  participants: DrawParticipant[];
  activeParticipants: DrawParticipant[];
  assignments: DrawAssignment[];
  revealedCount: number;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const storedRaw = useSyncExternalStore(
    subscribeToStorage,
    getStoredRaw,
    getServerStoredRaw,
  );
  const forced = useMemo(
    () => readStoredPairs(storedRaw, activeParticipants),
    [storedRaw, activeParticipants],
  );
  const [giverId, setGiverId] = useState("");
  const [receiverId, setReceiverId] = useState("");
  const [startConfirmOpen, setStartConfirmOpen] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [resetText, setResetText] = useState("");

  const drawn = drawStatus === "drawn";
  const activeById = useMemo(
    () => new Map(activeParticipants.map((participant) => [participant.id, participant])),
    [activeParticipants],
  );

  useEffect(() => {
    if (drawn) {
      writeStoredPairs([]);
    }
  }, [drawn]);

  const usedGivers = new Set(forced.map((pair) => pair.giverId));
  const usedReceivers = new Set(forced.map((pair) => pair.receiverId));
  const availableGivers = activeParticipants.filter(
    (participant) => !usedGivers.has(participant.id),
  );
  const availableReceivers = activeParticipants.filter(
    (participant) => !usedReceivers.has(participant.id),
  );
  const forcedNames = forced.flatMap((pair) => {
    const giver = activeById.get(pair.giverId);
    const receiver = activeById.get(pair.receiverId);
    return giver && receiver ? [{ ...pair, giverName: giver.name, receiverName: receiver.name }] : [];
  });

  function addPair(nextGiverId: string, nextReceiverId: string) {
    setError(null);
    setNotice(null);

    if (!nextGiverId || !nextReceiverId) {
      setError("Choose both a giver and a receiver.");
      return;
    }

    if (nextGiverId === nextReceiverId) {
      setError("A participant cannot give to themselves.");
      return;
    }

    if (usedGivers.has(nextGiverId)) {
      setError("That giver is already in your plan.");
      return;
    }

    if (usedReceivers.has(nextReceiverId)) {
      setError("That receiver is already in your plan.");
      return;
    }

    writeStoredPairs([
      ...forced,
      { giverId: nextGiverId, receiverId: nextReceiverId },
    ]);
    setGiverId("");
    setReceiverId("");
  }

  function removePair(giver: string) {
    writeStoredPairs(forced.filter((pair) => pair.giverId !== giver));
    setNotice(null);
  }

  function addRandomPair() {
    setError(null);
    setNotice(null);

    const givers = activeParticipants.filter(
      (participant) => !usedGivers.has(participant.id),
    );
    const receivers = activeParticipants.filter(
      (participant) => !usedReceivers.has(participant.id),
    );

    const possible = givers.filter((giver) =>
      receivers.some((receiver) => receiver.id !== giver.id),
    );

    if (possible.length === 0) {
      setError("There are no more random pairs that can be added.");
      return;
    }

    const giver = possible[Math.floor(Math.random() * possible.length)]!;
    const receiverOptions = receivers.filter(
      (receiver) => receiver.id !== giver.id,
    );
    const receiver =
      receiverOptions[Math.floor(Math.random() * receiverOptions.length)]!;

    writeStoredPairs([
      ...forced,
      { giverId: giver.id, receiverId: receiver.id },
    ]);
    setNotice(
      `Added ${giver.name} → ${receiver.name}. The rest of the draw stays random.`,
    );
  }

  function confirmStart() {
    setStartConfirmOpen(false);
    setError(null);
    setNotice(null);

    startTransition(async () => {
      const result: DrawActionState = await startDraw(forced);
      if (result.error) {
        setError(result.error);
        return;
      }

      writeStoredPairs([]);
      router.refresh();
    });
  }

  function confirmReset() {
    setResetConfirmOpen(false);

    startTransition(async () => {
      const result = await resetDraw(resetText);
      if (result.error) {
        setError(result.error);
        return;
      }

      setResetText("");
      router.refresh();
    });
  }

  return (
    <div className="flex flex-col gap-4">
      {error ? (
        <Alert variant="destructive">
          <TriangleAlert aria-hidden="true" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}

      {notice ? (
        <Alert>
          <ListChecks aria-hidden="true" />
          <AlertDescription>{notice}</AlertDescription>
        </Alert>
      ) : null}

      <Card className="border-gold/20 bg-cream text-pine-soft">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Gift className="size-5 text-santa-red" aria-hidden="true" />
            <CardTitle className="text-xl">
              {drawn ? "The draw has started" : "Ready when you are"}
            </CardTitle>
          </div>
          <CardDescription className="text-pine-soft/65">
            {drawn
              ? `${assignments.length} pairings were created for ${activeParticipants.length} active participants.`
              : `${activeParticipants.length} active participants are ready. You can force a few pairings for fun, or leave everything random.`}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant={drawn ? "default" : "secondary"}
              className={drawn ? "bg-santa-red text-cream" : ""}
            >
              {drawn ? "Drawn" : "Open"}
            </Badge>
            {drawn ? (
              <>
                <Badge variant="outline" className="border-pine-soft/20">
                  {revealedCount} of {assignments.length} revealed
                </Badge>
                {drawnAt ? (
                  <span className="text-xs text-pine-soft/55">
                    Started {formatDateTime(drawnAt)}
                  </span>
                ) : null}
              </>
            ) : (
              <span className="text-xs text-pine-soft/55">
                {forced.length} forced pairing{forced.length === 1 ? "" : "s"}
              </span>
            )}
          </div>

          {!drawn ? (
            <div className="flex flex-col gap-3 rounded-xl border border-pine-soft/15 bg-white/40 p-3">
              <div className="flex flex-col gap-1">
                <p className="font-medium">Plan a pairing (optional)</p>
                <p className="text-xs text-pine-soft/60">
                  For example: make Alice give to Bob. Everyone else is still
                  drawn at random, and you can&apos;t force someone to give to
                  themselves.
                </p>
              </div>

              <div className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
                <div className="space-y-1">
                  <Label htmlFor="forced-giver" className="text-xs">
                    Giver
                  </Label>
                  <select
                    id="forced-giver"
                    value={giverId}
                    onChange={(event) => setGiverId(event.target.value)}
                    className="h-8 w-full rounded-lg border border-pine-soft/20 bg-white/70 px-2 text-sm text-pine-soft outline-none focus-visible:border-gold focus-visible:ring-2 focus-visible:ring-gold/40"
                  >
                    <option value="">Choose a giver</option>
                    {availableGivers.map((participant) => (
                      <option key={participant.id} value={participant.id}>
                        {participant.name}
                        {participant.department ? ` — ${participant.department}` : ""}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <Label htmlFor="forced-receiver" className="text-xs">
                    Receiver
                  </Label>
                  <select
                    id="forced-receiver"
                    value={receiverId}
                    onChange={(event) => setReceiverId(event.target.value)}
                    className="h-8 w-full rounded-lg border border-pine-soft/20 bg-white/70 px-2 text-sm text-pine-soft outline-none focus-visible:border-gold focus-visible:ring-2 focus-visible:ring-gold/40"
                  >
                    <option value="">Choose a receiver</option>
                    {availableReceivers
                      .filter((participant) => participant.id !== giverId)
                      .map((participant) => (
                        <option key={participant.id} value={participant.id}>
                          {participant.name}
                          {participant.department
                            ? ` — ${participant.department}`
                            : ""}
                        </option>
                      ))}
                  </select>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  className="self-end border-pine-soft/20 text-pine-soft"
                  onClick={() => addPair(giverId, receiverId)}
                  disabled={availableGivers.length === 0}
                >
                  Add pair
                </Button>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="text-pine-soft"
                  onClick={addRandomPair}
                  disabled={availableGivers.length === 0}
                >
                  <Dices className="size-4" aria-hidden="true" />
                  Surprise pair
                </Button>
                {forced.length > 0 ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="text-pine-soft"
                    onClick={() => {
                      writeStoredPairs([]);
                      setNotice(null);
                    }}
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                    Clear plan
                  </Button>
                ) : null}
              </div>

              {forcedNames.length > 0 ? (
                <ul className="flex flex-col gap-1.5">
                  {forcedNames.map((pair) => (
                    <li
                      key={pair.giverId}
                      className="flex items-center justify-between gap-3 rounded-lg bg-gold/10 px-3 py-2 text-sm"
                    >
                      <span className="min-w-0">
                        <strong>{pair.giverName}</strong>
                        <span className="text-pine-soft/55"> gives to </span>
                        <strong>{pair.receiverName}</strong>
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => removePair(pair.giverId)}
                        aria-label={`Remove ${pair.giverName} to ${pair.receiverName}`}
                      >
                        <Trash2 aria-hidden="true" />
                      </Button>
                    </li>
                  ))}
                </ul>
              ) : null}

              <p className="flex items-center gap-1.5 text-xs text-pine-soft/55">
                <Shuffle className="size-3.5" aria-hidden="true" />
                Plans are saved in this browser until the draw starts.
              </p>
            </div>
          ) : null}

          <div className="flex flex-wrap gap-2">
            {!drawn ? (
              <Button
                type="button"
                onClick={() => setStartConfirmOpen(true)}
                disabled={pending || activeParticipants.length < 2}
              >
                <Gift data-icon="inline-start" aria-hidden="true" />
                {pending ? "Starting..." : "Start draw"}
              </Button>
            ) : null}
            <Button
              type="button"
              variant="outline"
              className="border-pine-soft/20 text-pine-soft"
              onClick={() => router.refresh()}
              disabled={pending}
            >
              Refresh
            </Button>
          </div>

          {activeParticipants.length < 2 ? (
            <p className="text-xs text-pine-soft/60">
              At least 2 active participants are needed before you can start.
            </p>
          ) : activeParticipants.length === 2 ? (
            <p className="text-xs text-pine-soft/60">
              With 2 participants, the draw is simply each person giving to the
              other.
            </p>
          ) : null}

          <p className="flex items-center gap-1.5 text-xs text-pine-soft/55">
            <LockKeyhole className="size-3.5" aria-hidden="true" />
            Participants cannot register, edit or delete while the draw is
            active.
          </p>
        </CardContent>
      </Card>

      {drawn ? (
        <Card className="border-gold/20 bg-cream text-pine-soft">
          <CardHeader>
            <div className="flex items-center gap-2">
              <UserRound className="size-5 text-santa-red" aria-hidden="true" />
              <CardTitle className="text-xl">Pairings &amp; reveal progress</CardTitle>
            </div>
            <CardDescription className="text-pine-soft/65">
              Admin view. You can see who has whom and who has opened their
              gift. Participants still only see their own person.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {assignments.length === 0 ? (
              <p className="rounded-lg border border-dashed border-pine-soft/25 px-4 py-8 text-center text-sm text-pine-soft/60">
                No pairings were found for this draw.
              </p>
            ) : (
              <div className="overflow-hidden rounded-lg border border-pine-soft/15">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-pine-soft/5 hover:bg-pine-soft/5">
                      <TableHead className="px-3">Giver</TableHead>
                      <TableHead className="px-3">Gives to</TableHead>
                      <TableHead className="px-3">Reveal</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {assignments.map((assignment) => (
                      <TableRow key={assignment.giverId}>
                        <TableCell className="px-3 py-2.5">
                          <p className="font-medium">{assignment.giverName}</p>
                          <p className="text-xs text-pine-soft/55">
                            {assignment.giverDepartment ?? "No department"}
                          </p>
                        </TableCell>
                        <TableCell className="px-3 py-2.5">
                          <p className="font-medium">{assignment.receiverName}</p>
                          <p className="text-xs text-pine-soft/55">
                            {assignment.receiverDepartment ?? "No department"}
                          </p>
                        </TableCell>
                        <TableCell className="px-3 py-2.5">
                          {assignment.revealedAt ? (
                            <Badge className="bg-pine-soft text-cream">
                              Revealed
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="border-pine-soft/25">
                              Not yet
                            </Badge>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}

            <div className="flex flex-col gap-2 rounded-lg border border-santa-red/25 bg-santa-red/5 p-3">
              <div className="flex flex-col gap-1">
                <p className="font-medium text-santa-red">Danger zone</p>
                <p className="text-xs text-pine-soft/60">
                  Resetting deletes every pairing and reveal, reopens
                  registration and returns the draw to <strong>open</strong>.
                </p>
              </div>
              <div>
                <Button
                  type="button"
                  variant="destructive"
                  onClick={() => setResetConfirmOpen(true)}
                  disabled={pending}
                >
                  <Trash2 data-icon="inline-start" aria-hidden="true" />
                  Reset draw
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : null}

      <AlertDialog open={startConfirmOpen} onOpenChange={setStartConfirmOpen}>
        <AlertDialogContent className="bg-cream text-pine-soft">
          <AlertDialogHeader>
            <AlertDialogTitle>Start the draw now?</AlertDialogTitle>
            <AlertDialogDescription className="text-pine-soft/65">
              {forced.length > 0
                ? `${forced.length} forced pairing${forced.length === 1 ? "" : "s"} will be kept, and the rest will be random. `
                : "Everyone is paired randomly. "}
              Registration and participant changes will close immediately.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmStart}>
              Start draw
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={resetConfirmOpen}
        onOpenChange={(open) => {
          setResetConfirmOpen(open);
          if (!open) setResetText("");
        }}
      >
        <AlertDialogContent className="bg-cream text-pine-soft">
          <AlertDialogHeader>
            <AlertDialogTitle>Reset the draw?</AlertDialogTitle>
            <AlertDialogDescription className="text-pine-soft/65">
              This deletes all pairings and reveals. Type{" "}
              <strong>RESET</strong> to confirm.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <Input
            value={resetText}
            onChange={(event) => setResetText(event.target.value)}
            placeholder="RESET"
            aria-label="Type RESET to confirm"
            className="border-pine-soft/20 bg-white/70 text-pine-soft"
          />

          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmReset}
              disabled={resetText.trim().toUpperCase() !== "RESET"}
            >
              Reset draw
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {participants.some((participant) => !participant.isActive) ? (
        <p className="text-xs text-cream/40">
          Inactive participants are left out of the draw.
        </p>
      ) : null}
    </div>
  );
}
