"use client";

import { Filter, X } from "lucide-react";
import { Controller } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuditFilters } from "../hooks/useAuditFilters";
import { ACTION_KIND, type StaffActionKind } from "../models/StaffAction";
import { AuditTable } from "./AuditTable";

/** The staff audit log (supervisors): who did what, about which account or case, and when. */
export function AuditLogView() {
  const view = useAuditFilters();
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-h2">Audit log</h1>
        <p className="text-body-sm text-muted-foreground">
          Every change staff make, every search, and every account or case they open (once per 10 minutes). Kept as
          written: nobody can edit or remove an entry.
        </p>
      </div>
      <form noValidate onSubmit={view.onSubmit} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[repeat(4,minmax(0,1fr))_auto] lg:items-end">
        <Controller
          name="staffId"
          control={view.form.control}
          render={({ field }) => (
            <Field>
              <FieldLabel htmlFor="audit-staff">Staff member</FieldLabel>
              <Select name={field.name} value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id="audit-staff">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">Everyone</SelectItem>
                  {view.staff.map((member) => (
                    <SelectItem key={member.id} value={member.id}>
                      {member.displayName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          )}
        />
        <Controller
          name="kind"
          control={view.form.control}
          render={({ field }) => (
            <Field>
              <FieldLabel htmlFor="audit-kind">Kind</FieldLabel>
              <Select name={field.name} value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id="audit-kind">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All kinds</SelectItem>
                  {(Object.keys(ACTION_KIND) as StaffActionKind[]).map((kind) => (
                    <SelectItem key={kind} value={kind}>
                      {ACTION_KIND[kind].label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          )}
        />
        <Controller
          name="targetId"
          control={view.form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="audit-target">Account or case id</FieldLabel>
              <Input id="audit-target" aria-invalid={fieldState.invalid} {...field} />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        <Controller
          name="caseId"
          control={view.form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="audit-case">Done for case</FieldLabel>
              <Input id="audit-case" aria-invalid={fieldState.invalid} {...field} />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        <div className="flex gap-2">
          <Button type="submit">
            <Filter /> Filter
          </Button>
          <Button type="button" variant="ghost" onClick={view.reset}>
            <X /> Clear
          </Button>
        </div>
      </form>
      <AuditTable filter={view.filter} />
    </div>
  );
}
