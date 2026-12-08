"use client";

import { Lock } from "lucide-react";
import { Controller } from "react-hook-form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldError } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { useClaimNoteForm } from "../hooks/useClaimActionForm";
import { ENTRY_LABEL, formatMoment, type ClaimEntry, type DamageClaim } from "../models/Claim";

const AUTHOR: Record<ClaimEntry["author"], string> = { HOST: "Host", RENTER: "Renter", STAFF: "Staff", SYSTEM: "" };

function Entry({ entry }: { entry: ClaimEntry }) {
  const who = entry.author === "SYSTEM" ? null : (entry.authorName ?? AUTHOR[entry.author]);
  const what = ENTRY_LABEL[entry.kind] ?? entry.kind.toLowerCase();
  return (
    <li
      className={cn(
        "flex flex-col gap-1 rounded-lg border p-3",
        entry.internal ? "border-warning/40 bg-warning-soft/40" : "bg-card",
      )}
    >
      <div className="flex flex-wrap items-center gap-2 text-body-sm">
        {entry.author !== "SYSTEM" && <Badge variant="neutral-soft">{AUTHOR[entry.author]}</Badge>}
        <span className="font-medium">{who ? `${who} ${what}` : what}</span>
        {entry.internal && (
          <span className="flex items-center gap-1 text-caption text-muted-foreground">
            <Lock className="size-3" aria-hidden="true" /> staff only
          </span>
        )}
        <span className="ml-auto text-caption text-muted-foreground">{formatMoment(entry.postedAt)}</span>
      </div>
      {entry.text && <p className="text-body-sm whitespace-pre-wrap wrap-anywhere">{entry.text}</p>}
    </li>
  );
}

/** Everything that happened on the claim, oldest first, and a staff note at the end. */
export function ClaimTimeline({ claim, caseId }: { claim: DamageClaim; caseId: string | null }) {
  const note = useClaimNoteForm({ claimId: claim.id, caseId });
  return (
    <Card>
      <CardHeader>
        <CardTitle>History</CardTitle>
        <CardDescription>What the host, the renter and staff did. Notes are for staff only.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <ol className="flex flex-col gap-2">
          {claim.entries.map((entry) => (
            <Entry key={entry.id} entry={entry} />
          ))}
        </ol>
        <form noValidate onSubmit={note.onSubmit} className="flex flex-col gap-2">
          <Controller
            name="text"
            control={note.form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid} className="gap-1">
                <Textarea
                  {...field}
                  rows={3}
                  aria-label="Internal note"
                  aria-invalid={fieldState.invalid}
                  placeholder="Add a note for staff: what you checked, who you called."
                />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
          {note.errorMessage && (
            <Alert variant="error">
              <AlertDescription>{note.errorMessage}</AlertDescription>
            </Alert>
          )}
          <Button type="submit" variant="outline" className="w-fit self-end" disabled={note.saving}>
            {note.saving ? <Spinner /> : <Lock />} Add note
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
