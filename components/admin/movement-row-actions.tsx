"use client";

import { useState } from "react";
import { Check, Pencil, Undo2, X } from "lucide-react";
import {
  reverseInventoryMovementAction,
  updateMovementNoteAction,
} from "@/features/inventory/actions";

export function MovementRowActions({
  movementId,
  note,
  canReverse,
}: {
  movementId: string;
  note: string;
  canReverse: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const cleanNote = note.replace(/^\[Geri alındı\]\s*/, "");

  if (editing) {
    return (
      <form
        action={async (fd) => {
          await updateMovementNoteAction(fd);
          setEditing(false);
        }}
        className="flex items-center justify-end gap-1"
      >
        <input type="hidden" name="movementId" value={movementId} />
        <input
          name="note"
          required
          minLength={2}
          defaultValue={cleanNote}
          className="w-48 border border-white/20 bg-[#13171e] px-2 py-1 text-[11px] text-white"
        />
        <button
          type="submit"
          className="bg-emerald-700 p-1 text-white hover:bg-emerald-600"
          aria-label="Kaydet"
        >
          <Check aria-hidden className="size-3" />
        </button>
        <button
          type="button"
          onClick={() => setEditing(false)}
          className="border border-white/15 p-1 text-muted hover:text-white"
          aria-label="İptal"
        >
          <X aria-hidden className="size-3" />
        </button>
      </form>
    );
  }

  return (
    <div className="inline-flex items-center justify-end gap-1">
      <button
        type="button"
        onClick={() => setEditing(true)}
        title="Açıklamayı düzenle"
        className="border border-white/15 p-1 text-muted hover:text-white"
      >
        <Pencil aria-hidden className="size-3" />
      </button>
      {canReverse && (
        <form action={reverseInventoryMovementAction}>
          <input type="hidden" name="movementId" value={movementId} />
          <button
            type="submit"
            title="Bu stok hareketini geri al (ters düzeltme kaydı oluşturur)"
            className="inline-flex items-center gap-1 border border-amber-400/30 px-1.5 py-1 text-[10px] text-amber-200 hover:bg-amber-950/40"
          >
            <Undo2 aria-hidden className="size-3" />
            Geri Al
          </button>
        </form>
      )}
    </div>
  );
}
