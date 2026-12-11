"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Pencil, TriangleAlert } from "lucide-react";
import { changeAssignmentReceiver } from "@/lib/actions/admin-draw";
import type { DrawAssignment } from "@/lib/db/draw";
import { getSwappableAssignments } from "@/lib/draw/swap";
import { formatEventDateTime } from "@/lib/utils/datetime";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

function optionLabel(assignment: DrawAssignment) {
  const department = assignment.receiverDepartment
    ? ` — ${assignment.receiverDepartment}`
    : "";
  return `${assignment.receiverName}${department} (swaps with ${assignment.giverName})`;
}

export function PairingsTable({
  assignments,
}: {
  assignments: DrawAssignment[];
}) {
  const router = useRouter();
  const [target, setTarget] = useState<DrawAssignment | null>(null);
  const [receiverId, setReceiverId] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const swapOptions = useMemo(
    () => (target ? getSwappableAssignments(target, assignments) : []),
    [target, assignments],
  );

  const selected =
    swapOptions.find((option) => option.receiverId === receiverId) ?? null;

  function openChangeDialog(assignment: DrawAssignment) {
    setTarget(assignment);
    setReceiverId("");
    setError(null);
  }

  function closeChangeDialog() {
    if (pending) return;
    setTarget(null);
    setReceiverId("");
    setError(null);
  }

  function saveChange() {
    if (!target || !selected) return;

    setError(null);
    startTransition(async () => {
      const result = await changeAssignmentReceiver({
        giverId: target.giverId,
        receiverId: selected.receiverId,
        force: Boolean(target.revealedAt),
      });

      if (result.error) {
        setError(result.error);
        return;
      }

      setTarget(null);
      setReceiverId("");
      router.refresh();
    });
  }

  return (
    <>
      <div className="overflow-x-auto rounded-lg border border-pine-soft/15">
        <Table>
          <TableHeader>
            <TableRow className="bg-pine-soft/5 hover:bg-pine-soft/5">
              <TableHead className="px-3">Giver</TableHead>
              <TableHead className="px-3">Gives to</TableHead>
              <TableHead className="px-3">Revealed</TableHead>
              <TableHead className="px-3 text-right">Change</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {assignments.map((assignment) => {
              const options = getSwappableAssignments(
                assignment,
                assignments,
              );

              return (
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
                        {formatEventDateTime(assignment.revealedAt)}
                      </Badge>
                    ) : (
                      <Badge
                        variant="outline"
                        className="border-pine-soft/25"
                      >
                        Not yet
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="px-3 py-2.5 text-right">
                    {options.length === 0 ? (
                      <span className="text-xs font-medium text-pine-soft/50">
                        {assignment.revealedAt ? "Locked" : "No swap"}
                      </span>
                    ) : assignment.revealedAt ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="bg-[#ffd7d7] text-[#8f1d1d] hover:bg-[#ffc2c2]"
                        onClick={() => openChangeDialog(assignment)}
                      >
                        <Pencil data-icon="inline-start" aria-hidden="true" />
                        Force change
                      </Button>
                    ) : (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="bg-white"
                        onClick={() => openChangeDialog(assignment)}
                      >
                        <Pencil data-icon="inline-start" aria-hidden="true" />
                        Change
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      <Dialog
        open={target !== null}
        onOpenChange={(open) => {
          if (!open) closeChangeDialog();
        }}
      >
        {target ? (
          <DialogContent className="bg-cream text-pine-soft">
            <DialogHeader>
              <DialogTitle>
                {target.revealedAt
                  ? "Change a revealed pairing?"
                  : "Change this pairing"}
              </DialogTitle>
              <DialogDescription className="text-pine-soft/65">
                {target.revealedAt
                  ? `${target.giverName} has already revealed and saw ${target.receiverName}. Choose a new person and the unrevealed giver who has them will take ${target.receiverName} instead.`
                  : `${target.giverName} currently gives to ${target.receiverName}. Choose someone else and the person who had them will take ${target.receiverName} instead. Only unrevealed pairings can move.`}
              </DialogDescription>
            </DialogHeader>

            {target.revealedAt ? (
              <Alert variant="destructive">
                <TriangleAlert aria-hidden="true" />
                <AlertDescription>
                  {target.giverName} has already seen their current person.
                  Saving will show them someone else the next time they open
                  their pick. The person swapping with them is still
                  unrevealed, so their side stays secret.
                </AlertDescription>
              </Alert>
            ) : null}

            <div className="space-y-2">
              <Label htmlFor="new-receiver">
                New person for {target.giverName} to give to
              </Label>
              <select
                id="new-receiver"
                value={receiverId}
                onChange={(event) => setReceiverId(event.target.value)}
                className="h-9 w-full rounded-lg border border-pine-soft/20 bg-white/70 px-2 text-sm text-pine-soft outline-none focus-visible:border-gold focus-visible:ring-2 focus-visible:ring-gold/40"
              >
                <option value="">Choose someone</option>
                {swapOptions.map((option) => (
                  <option key={option.receiverId} value={option.receiverId}>
                    {optionLabel(option)}
                  </option>
                ))}
              </select>
            </div>

            {selected ? (
              <div className="rounded-lg border border-pine-soft/20 bg-white/60 p-3 text-sm">
                <p className="font-medium">After saving</p>
                <p>
                  {target.giverName} gives to {selected.receiverName}.
                </p>
                <p>
                  {selected.giverName} gives to {target.receiverName}.
                </p>
              </div>
            ) : null}

            {error ? (
              <Alert variant="destructive">
                <TriangleAlert aria-hidden="true" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            ) : null}

            <DialogFooter className="bg-transparent">
              <Button
                type="button"
                variant="outline"
                className="bg-white"
                onClick={closeChangeDialog}
                disabled={pending}
              >
                Cancel
              </Button>
              <Button
                type="button"
                onClick={saveChange}
                disabled={!selected || pending}
              >
                {pending
                  ? "Saving..."
                  : target.revealedAt
                    ? "Change anyway"
                    : "Save change"}
              </Button>
            </DialogFooter>
          </DialogContent>
        ) : null}
      </Dialog>
    </>
  );
}
