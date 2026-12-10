"use client";

import {
  useActionState,
  useCallback,
  useEffect,
  useMemo,
  useState,
  useTransition,
} from "react";
import { useRouter } from "next/navigation";
import {
  KeyRound,
  Pencil,
  RefreshCw,
  Search,
  Trash2,
  TriangleAlert,
  UserRound,
} from "lucide-react";
import {
  deleteParticipant,
  getParticipantCode,
  resetParticipantCode,
  saveParticipant,
  setParticipantActive,
  type ParticipantActionState,
} from "@/lib/actions/admin-participants";
import type { AdminParticipant } from "@/lib/db/admin";
import { CopyButton } from "@/components/admin/copy-button";
import { ExportParticipantsButton } from "@/components/admin/export-participants-button";
import { RegistrationLinkButton } from "@/components/admin/registration-link";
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
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function ParticipantsManager({
  participants,
  drawLocked,
}: {
  participants: AdminParticipant[];
  drawLocked: boolean;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [overrides, setOverrides] = useState<Record<string, boolean>>({});
  const [togglePending, setTogglePending] = useState<string | null>(null);
  const [codeTarget, setCodeTarget] = useState<AdminParticipant | null>(null);
  const [code, setCode] = useState<string | null>(null);
  const [codeError, setCodeError] = useState<string | null>(null);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<AdminParticipant | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminParticipant | null>(
    null,
  );
  const [codeLoading, startCodeTransition] = useTransition();

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return participants;

    return participants.filter((participant) => {
      return (
        participant.name.toLowerCase().includes(needle) ||
        (participant.department ?? "").toLowerCase().includes(needle)
      );
    });
  }, [participants, query]);

  function toggleActive(participant: AdminParticipant, next: boolean) {
    setError(null);
    setTogglePending(participant.id);
    setOverrides((current) => ({ ...current, [participant.id]: next }));

    startCodeTransition(async () => {
      const result = await setParticipantActive(participant.id, next);
      setTogglePending(null);

      if (result.error) {
        setOverrides((current) => {
          const nextOverrides = { ...current };
          delete nextOverrides[participant.id];
          return nextOverrides;
        });
        setError(result.error);
        return;
      }

      router.refresh();
    });
  }

  function openCodeDialog(participant: AdminParticipant) {
    setCodeTarget(participant);
    setCode(null);
    setCodeError(null);

    startCodeTransition(async () => {
      const result = await getParticipantCode(participant.id);
      if (result.code) {
        setCode(result.code);
      } else {
        setCodeError(result.error ?? "Could not load that code.");
      }
    });
  }

  function resetCode() {
    if (!codeTarget) return;

    setResetConfirmOpen(false);
    setCodeError(null);
    startCodeTransition(async () => {
      const result = await resetParticipantCode(codeTarget.id);
      if (result.code) {
        setCode(result.code);
        router.refresh();
      } else {
        setCodeError(result.error ?? "Could not reset that code.");
      }
    });
  }

  function removeParticipant(participant: AdminParticipant) {
    setError(null);
    setDeleteTarget(null);

    startCodeTransition(async () => {
      const result = await deleteParticipant(participant.id);
      if (result.error) {
        setError(result.error);
        return;
      }

      router.refresh();
    });
  }

  const handleEditSaved = useCallback(() => {
    setEditTarget(null);
    router.refresh();
  }, [router]);

  return (
    <div className="flex flex-col gap-4">
      {error ? (
        <Alert variant="destructive">
          <TriangleAlert aria-hidden="true" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}

      <Card className="border-gold/20 bg-cream text-pine-soft">
        <CardHeader className="gap-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-1">
              <CardTitle className="text-xl">Participants</CardTitle>
              <CardDescription className="text-pine-soft/65">
                Everyone registers themselves. You can edit names, manage
                photos, lock accounts and recover access codes here.
              </CardDescription>
            </div>
            <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
              <div className="flex flex-wrap items-center gap-2">
                <RegistrationLinkButton />
                <ExportParticipantsButton participants={participants} />
              </div>
              <p className="text-xs text-pine-soft/55">
                Link: <code className="font-medium">/register</code>
              </p>
            </div>
          </div>
        </CardHeader>

        <CardContent className="flex flex-col gap-4">
          <div className="relative max-w-sm">
            <Search
              className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-pine-soft/45"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by name or department"
              aria-label="Search participants"
              className="border-pine-soft/20 bg-white/60 pl-8 text-pine-soft placeholder:text-pine-soft/40"
            />
          </div>

          {participants.length === 0 ? (
            <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-pine-soft/25 px-6 py-12 text-center">
              <UserRound
                className="size-8 text-pine-soft/40"
                aria-hidden="true"
              />
              <p className="font-medium">No one has registered yet.</p>
              <p className="max-w-sm text-sm text-pine-soft/60">
                Share the registration link above. Each person gets their own
                4-digit code.
              </p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-lg border border-pine-soft/15">
              <Table>
                <TableHeader>
                  <TableRow className="bg-pine-soft/5 hover:bg-pine-soft/5">
                    <TableHead className="px-3">Participant</TableHead>
                    <TableHead className="hidden px-3 sm:table-cell">
                      Registered
                    </TableHead>
                    <TableHead className="px-3">Active</TableHead>
                    <TableHead className="px-3 text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={4}
                        className="px-3 py-8 text-center text-sm text-pine-soft/60"
                      >
                        No participants match “{query}”.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filtered.map((participant) => {
                      const isActive =
                        overrides[participant.id] ?? participant.isActive;

                      return (
                        <TableRow key={participant.id}>
                          <TableCell className="px-3 py-2.5">
                            <div className="flex items-center gap-3">
                              <span className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-pine-soft/10 text-xs font-semibold text-pine-soft ring-1 ring-pine-soft/15">
                                {participant.photoUrl ? (
                                  // Signed, short-lived URL from the private bucket.
                                  // eslint-disable-next-line @next/next/no-img-element
                                  <img
                                    src={participant.photoUrl}
                                    alt=""
                                    className="size-full object-cover"
                                  />
                                ) : (
                                  initials(participant.name)
                                )}
                              </span>
                              <div className="min-w-0 leading-tight">
                                <p className="truncate font-medium">
                                  {participant.name}
                                </p>
                                <p className="truncate text-xs text-pine-soft/55">
                                  {participant.department ?? "No department"}
                                </p>
                              </div>
                            </div>
                          </TableCell>

                          <TableCell className="hidden px-3 text-sm text-pine-soft/60 sm:table-cell">
                            {formatDate(participant.createdAt)}
                          </TableCell>

                          <TableCell className="px-3">
                            <Switch
                              checked={isActive}
                              disabled={
                                drawLocked || togglePending === participant.id
                              }
                              onCheckedChange={(checked) =>
                                toggleActive(participant, checked)
                              }
                              aria-label={`${isActive ? "Deactivate" : "Activate"} ${participant.name}`}
                            />
                          </TableCell>

                          <TableCell className="px-3">
                            <div className="flex items-center justify-end gap-2">
                              <Button
                                type="button"
                                variant="outline"
                                size="icon-sm"
                                title="View access code"
                                className="bg-gold/25 hover:bg-gold/45"
                                onClick={() => openCodeDialog(participant)}
                              >
                                <KeyRound aria-hidden="true" />
                                <span className="sr-only">
                                  View {participant.name}&apos;s access code
                                </span>
                              </Button>
                              <Button
                                type="button"
                                variant="outline"
                                size="icon-sm"
                                title="Edit participant"
                                className="bg-white hover:bg-[#fff0cc]"
                                disabled={drawLocked}
                                onClick={() => setEditTarget(participant)}
                              >
                                <Pencil aria-hidden="true" />
                                <span className="sr-only">
                                  Edit {participant.name}
                                </span>
                              </Button>
                              <Button
                                type="button"
                                variant="outline"
                                size="icon-sm"
                                title="Delete participant"
                                className="bg-[#ffd7d7] text-[#8f1d1d] hover:bg-[#ffc2c2]"
                                disabled={drawLocked}
                                onClick={() => setDeleteTarget(participant)}
                              >
                                <Trash2 aria-hidden="true" />
                                <span className="sr-only">
                                  Delete {participant.name}
                                </span>
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog
        open={codeTarget !== null}
        onOpenChange={(open) => {
          if (!open) {
            setCodeTarget(null);
            setCode(null);
            setCodeError(null);
          }
        }}
      >
        <DialogContent className="bg-cream text-pine-soft">
          <DialogHeader>
            <DialogTitle>Access code</DialogTitle>
            <DialogDescription className="text-pine-soft/65">
              {codeTarget
                ? `${codeTarget.name} can sign in with this 4-digit code.`
                : ""}
            </DialogDescription>
          </DialogHeader>

          {codeError ? (
            <Alert variant="destructive">
              <AlertDescription>{codeError}</AlertDescription>
            </Alert>
          ) : null}

          <div className="flex flex-col items-center gap-3 rounded-lg border border-gold/30 bg-gold/10 px-4 py-6">
            {codeLoading && !code ? (
              <p className="text-sm text-pine-soft/60">Loading code...</p>
            ) : (
              <p className="font-mono text-4xl font-semibold tracking-[0.35em] text-pine-soft">
                {code ?? "----"}
              </p>
            )}
            {code ? <CopyButton value={code} label="Copy code" /> : null}
          </div>

          <DialogFooter className="bg-transparent">
            <Button
              type="button"
              variant="outline"
              onClick={() => setResetConfirmOpen(true)}
              disabled={codeLoading || !codeTarget}
            >
              <RefreshCw data-icon="inline-start" aria-hidden="true" />
              New code
            </Button>
            <Button type="button" onClick={() => setCodeTarget(null)}>
              Done
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={resetConfirmOpen}
        onOpenChange={setResetConfirmOpen}
      >
        <AlertDialogContent className="bg-cream text-pine-soft">
          <AlertDialogHeader>
            <AlertDialogTitle>Replace this access code?</AlertDialogTitle>
            <AlertDialogDescription className="text-pine-soft/65">
              The old code stops working immediately. Give the new code to{" "}
              {codeTarget?.name ?? "this participant"}. Any login lock is also
              cleared.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={resetCode}>
              Generate new code
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <EditParticipantDialog
        participant={editTarget}
        drawLocked={drawLocked}
        onOpenChange={(open) => {
          if (!open) setEditTarget(null);
        }}
        onSaved={handleEditSaved}
      />

      <AlertDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <AlertDialogContent className="bg-cream text-pine-soft">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this participant?</AlertDialogTitle>
            <AlertDialogDescription className="text-pine-soft/65">
              {deleteTarget?.name ?? "This participant"} and their photo will be
              removed. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (deleteTarget) removeParticipant(deleteTarget);
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function EditParticipantDialog({
  participant,
  drawLocked,
  onOpenChange,
  onSaved,
}: {
  participant: AdminParticipant | null;
  drawLocked: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved: () => void;
}) {
  return (
    <Dialog open={participant !== null} onOpenChange={onOpenChange}>
      {participant ? (
        <DialogContent className="bg-cream text-pine-soft">
          <EditParticipantForm
            participant={participant}
            drawLocked={drawLocked}
            onSaved={onSaved}
            onCancel={() => onOpenChange(false)}
          />
        </DialogContent>
      ) : null}
    </Dialog>
  );
}

function EditParticipantForm({
  participant,
  drawLocked,
  onSaved,
  onCancel,
}: {
  participant: AdminParticipant;
  drawLocked: boolean;
  onSaved: () => void;
  onCancel: () => void;
}) {
  const [state, formAction, pending] = useActionState<
    ParticipantActionState,
    FormData
  >(saveParticipant, {});

  useEffect(() => {
    if (state.success) onSaved();
  }, [state.success, onSaved]);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <DialogHeader>
        <DialogTitle>Edit participant</DialogTitle>
        <DialogDescription className="text-pine-soft/65">
          Names are unique. Only the admin can change a name after
          registration.
        </DialogDescription>
      </DialogHeader>

      <input type="hidden" name="id" value={participant.id} />

      <div className="space-y-2">
        <Label htmlFor="edit-name">Name</Label>
        <Input
          id="edit-name"
          name="name"
          defaultValue={participant.name}
          required
          minLength={2}
          maxLength={80}
          autoComplete="off"
          className="border-pine-soft/20 bg-white/60 text-pine-soft"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="edit-department">Department (optional)</Label>
        <Input
          id="edit-department"
          name="department"
          defaultValue={participant.department ?? ""}
          maxLength={80}
          autoComplete="off"
          className="border-pine-soft/20 bg-white/60 text-pine-soft"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="edit-photo">Photo</Label>
        <Input
          id="edit-photo"
          name="photo"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="border-pine-soft/20 bg-white/60 text-pine-soft file:text-pine-soft"
        />
        <p className="text-xs text-pine-soft/55">
          JPEG, PNG or WebP up to 2 MB. Leave empty to keep the current photo.
        </p>
      </div>

      {state.error ? (
        <Alert variant="destructive">
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      ) : null}

      <DialogFooter className="bg-transparent">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={pending || drawLocked}>
          {pending ? "Saving..." : "Save changes"}
        </Button>
      </DialogFooter>
    </form>
  );
}
