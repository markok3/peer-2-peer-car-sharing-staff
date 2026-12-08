"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import type { AuditFilter } from "../models/StaffAction";
import { auditFilterSchema, type AuditFilterInput } from "../schemas/auditSchemas";
import { selectStaffMembers } from "../store/auditSelectors";
import { loadStaffMembers } from "../store/auditThunks";

/** The Audit log page's filter form; the applied filter changes only on submit. */
export function useAuditFilters() {
  const dispatch = useAppDispatch();
  const staff = useAppSelector(selectStaffMembers);
  const [filter, setFilter] = useState<AuditFilter>({});
  const form = useForm<AuditFilterInput>({
    resolver: zodResolver(auditFilterSchema),
    defaultValues: { staffId: "ALL", kind: "ALL", targetId: "", caseId: "" },
  });
  useEffect(() => {
    void dispatch(loadStaffMembers());
  }, [dispatch]);

  const onSubmit = form.handleSubmit((input) =>
    setFilter({
      staffId: input.staffId === "ALL" ? undefined : input.staffId,
      kind: input.kind === "ALL" ? undefined : input.kind,
      targetId: input.targetId.trim() || undefined,
      caseId: input.caseId || undefined,
    }),
  );
  const reset = () => {
    form.reset({ staffId: "ALL", kind: "ALL", targetId: "", caseId: "" });
    setFilter({});
  };

  return { form, onSubmit, reset, filter, staff };
}
