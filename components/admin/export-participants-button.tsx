"use client";

import { useState } from "react";
import { FileDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { appName, eventTimeZone } from "@/lib/config";
import type { AdminParticipant } from "@/lib/db/admin";

const dateFormatter = new Intl.DateTimeFormat("en-LK", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: eventTimeZone,
});

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return dateFormatter.format(date);
}

export function ExportParticipantsButton({
  participants,
}: {
  participants: AdminParticipant[];
}) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function exportPdf() {
    setPending(true);
    setError(null);

    try {
      const [{ jsPDF }, { autoTable }] = await Promise.all([
        import("jspdf"),
        import("jspdf-autotable"),
      ]);

      const doc = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      const generatedAt = new Intl.DateTimeFormat("en-LK", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: eventTimeZone,
      }).format(new Date());

      const activeCount = participants.filter(
        (participant) => participant.isActive,
      ).length;

      doc.setFont("helvetica", "bold");
      doc.setFontSize(18);
      doc.text(`${appName} - Participants`, 14, 18);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.text(
        `Generated ${generatedAt} - ${participants.length} participant(s), ${activeCount} active`,
        14,
        25,
      );

      autoTable(doc, {
        startY: 31,
        head: [["#", "Name", "Department", "Registered", "Status"]],
        body: participants.map((participant, index) => [
          String(index + 1),
          participant.name,
          participant.department ?? "-",
          formatDate(participant.createdAt),
          participant.isActive ? "Active" : "Inactive",
        ]),
        theme: "grid",
        styles: {
          font: "helvetica",
          fontSize: 9,
          cellPadding: 2.5,
          textColor: [16, 38, 31],
          lineColor: [16, 38, 31],
          lineWidth: 0.2,
        },
        headStyles: {
          fillColor: [242, 193, 78],
          textColor: [16, 38, 31],
          fontStyle: "bold",
        },
        alternateRowStyles: {
          fillColor: [255, 247, 230],
        },
        columnStyles: {
          0: { cellWidth: 10, halign: "right" },
          4: { cellWidth: 22 },
        },
        didDrawPage: () => {
          doc.setFontSize(8);
          doc.setTextColor(90, 110, 100);
          doc.text(
            `${appName} - page ${doc.getNumberOfPages()}`,
            14,
            doc.internal.pageSize.height - 8,
          );
        },
      });

      const stamp = new Date().toISOString().slice(0, 10);
      doc.save(`secret-santa-participants-${stamp}.pdf`);
    } catch {
      setError("Could not create the PDF. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex flex-col items-start gap-1 sm:items-end">
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={exportPdf}
        disabled={pending || participants.length === 0}
      >
        <FileDown data-icon="inline-start" aria-hidden="true" />
        {pending ? "Preparing..." : "Export PDF"}
      </Button>
      {error ? (
        <p className="text-xs font-medium text-santa-red">{error}</p>
      ) : null}
    </div>
  );
}
