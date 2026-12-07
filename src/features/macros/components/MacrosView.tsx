"use client";

import { MessageSquareText, Pencil, Plus, RotateCw, TriangleAlert } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { useMacros } from "../hooks/useMacros";
import { MacroDialog } from "./MacroDialog";

/** Saved replies: add, edit and retire (retired ones are kept, only no longer offered). */
export function MacrosView() {
  const view = useMacros();
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-h2">Macros</h1>
          <p className="text-body-sm text-muted-foreground">Saved replies every agent can insert and adapt.</p>
        </div>
        <MacroDialog
          macro={null}
          trigger={
            <Button>
              <Plus /> New macro
            </Button>
          }
        />
      </div>
      {view.failed ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <TriangleAlert />
            </EmptyMedia>
            <EmptyTitle>Macros didn&apos;t load</EmptyTitle>
            <EmptyDescription>{view.errorMessage}</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button variant="outline" onClick={view.retry}>
              <RotateCw /> Try again
            </Button>
          </EmptyContent>
        </Empty>
      ) : view.loading ? (
        <div className="grid gap-4 md:grid-cols-2" role="status" aria-label="Loading macros">
          {[0, 1, 2, 3].map((tile) => (
            <Skeleton key={tile} className="h-36 rounded-xl" />
          ))}
        </div>
      ) : view.macros.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <MessageSquareText />
            </EmptyMedia>
            <EmptyTitle>No macros</EmptyTitle>
            <EmptyDescription>Add the replies you write again and again.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {view.macros.map((macro) => (
            <Card key={macro.id}>
              <CardHeader>
                <CardTitle>{macro.title}</CardTitle>
                <CardAction className="flex gap-1">
                  <MacroDialog
                    macro={macro}
                    trigger={
                      <Button variant="ghost" size="icon" aria-label={`Edit ${macro.title}`}>
                        <Pencil />
                      </Button>
                    }
                  />
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" size="sm">
                        Retire
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Retire “{macro.title}”?</AlertDialogTitle>
                        <AlertDialogDescription>
                          Agents won&apos;t be offered it any more. It stays in the history.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Keep it</AlertDialogCancel>
                        <AlertDialogAction onClick={() => void view.retire(macro.id)}>Retire</AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </CardAction>
              </CardHeader>
              <CardContent className="text-body-sm whitespace-pre-wrap text-muted-foreground">{macro.body}</CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
