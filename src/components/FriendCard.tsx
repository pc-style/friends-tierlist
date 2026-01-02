"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Id } from "../../convex/_generated/dataModel";

export type Friend = {
  _id: Id<"friends">;
  name: string;
  imageUrl: string | null;
  tier: string;
  order: number;
};

type Props = {
  friend: Friend;
  onEdit?: (friend: Friend) => void;
  onDelete?: (friendId: Id<"friends">) => void;
  disabled?: boolean;
};

export function FriendCard({ friend, onEdit, onDelete, disabled }: Props) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: friend._id,
    disabled,
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group relative flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-xl bg-zinc-800/80 backdrop-blur-sm border border-white/5 p-1 transition-all ${isDragging ? "z-50 scale-105 opacity-50 shadow-2xl ring-2 ring-blue-500/50" : "hover:bg-zinc-800/90 hover:border-white/10"
        } ${disabled ? "" : "cursor-grab active:cursor-grabbing touch-none"}`}
      {...attributes}
      {...listeners}
    >
      <div className="relative h-9 w-9 shrink-0">
        {friend.imageUrl ? (
          <img
            src={friend.imageUrl}
            alt={friend.name}
            className="h-full w-full rounded-full object-cover shadow-inner"
            draggable={false}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center rounded-full bg-gradient-to-br from-zinc-700 to-zinc-800 text-base font-bold text-zinc-400 shadow-inner">
            {friend.name.charAt(0).toUpperCase()}
          </div>
        )}
      </div>
      <span className="mt-1 w-full truncate px-1 text-[11px] font-bold text-center text-zinc-100 leading-tight">
        {friend.name}
      </span>

      {!disabled && (
        <div className="absolute -right-1.5 -top-1.5 flex gap-1 opacity-0 transition-all group-hover:opacity-100 sm:opacity-0 focus-within:opacity-100">
          {onEdit && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onEdit(friend);
              }}
              onPointerDown={(e) => e.stopPropagation()}
              className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-white shadow-lg shadow-blue-900/40 hover:bg-blue-500 active:scale-90"
            >
              <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
              </svg>
            </button>
          )}
          {onDelete && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete(friend._id);
              }}
              onPointerDown={(e) => e.stopPropagation()}
              className="flex h-5 w-5 items-center justify-center rounded-full bg-red-600 text-white shadow-lg shadow-red-900/40 hover:bg-red-500 active:scale-90"
            >
              <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
