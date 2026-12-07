"use client";

import type { ReactNode } from "react";
import { Controller } from "react-hook-form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { useMacroForm } from "../hooks/useMacroForm";
import type { Macro } from "../models/Macro";

/** Add a macro, or change one. */
export function MacroDialog({ macro, trigger }: { macro: Macro | null; trigger: ReactNode }) {
  const view = useMacroForm(macro);
  const formId = `macro-form-${macro?.id ?? "new"}`;
  return (
    <Dialog open={view.open} onOpenChange={view.onOpenChange}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{macro ? "Edit macro" : "New macro"}</DialogTitle>
          <DialogDescription>Agents insert it into a reply and adapt it before sending.</DialogDescription>
        </DialogHeader>
        <form noValidate onSubmit={view.onSubmit} id={formId}>
          <FieldGroup>
            <Controller
              name="title"
              control={view.form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={`${formId}-title`}>Title</FieldLabel>
                  <Input id={`${formId}-title`} maxLength={80} aria-invalid={fieldState.invalid} {...field} />
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
            <Controller
              name="body"
              control={view.form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={`${formId}-body`}>Reply</FieldLabel>
                  <Textarea id={`${formId}-body`} rows={7} aria-invalid={fieldState.invalid} {...field} />
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
            {view.errorMessage && (
              <Alert variant="error">
                <AlertDescription>{view.errorMessage}</AlertDescription>
              </Alert>
            )}
          </FieldGroup>
        </form>
        <DialogFooter>
          <Button type="submit" form={formId} disabled={view.saving}>
            {view.saving && <Spinner />} Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
