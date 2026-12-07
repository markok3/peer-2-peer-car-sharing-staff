"use client";

import { MessageSquareText } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useMacros } from "../hooks/useMacros";

/** "Macros": puts a saved reply into the reply box, to adapt before sending. */
export function MacroPicker({ onPick }: { onPick: (text: string) => void }) {
  const { macros, loading } = useMacros();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="outline" size="sm">
          <MessageSquareText /> Macros
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72">
        <DropdownMenuLabel>Insert a saved reply</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {loading ? (
          <DropdownMenuItem disabled>Loading…</DropdownMenuItem>
        ) : macros.length === 0 ? (
          <DropdownMenuItem disabled>No macros yet</DropdownMenuItem>
        ) : (
          macros.map((macro) => (
            <DropdownMenuItem key={macro.id} onSelect={() => onPick(macro.body)} className="flex-col items-start gap-0.5">
              <span className="font-medium">{macro.title}</span>
              <span className="line-clamp-2 text-caption text-muted-foreground">{macro.body}</span>
            </DropdownMenuItem>
          ))
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
