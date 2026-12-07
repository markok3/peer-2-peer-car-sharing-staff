/** A saved reply (backend `MacroResponse`). Retired macros are kept but no longer offered. */
export type Macro = { id: string; title: string; body: string; active: boolean };
