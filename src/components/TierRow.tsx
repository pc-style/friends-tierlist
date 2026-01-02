"use client";

import { useDroppable } from "@dnd-kit/core";
import { SortableContext, horizontalListSortingStrategy } from "@dnd-kit/sortable";
import { FriendCard, Friend } from "./FriendCard";
import { Id } from "../../convex/_generated/dataModel";

const TIER_COLORS: Record<string, string> = {
  S: "from-red-600 to-red-700",
  A: "from-orange-500 to-orange-600",
  B: "from-yellow-500 to-yellow-600",
  C: "from-green-500 to-green-600",
  D: "from-blue-500 to-blue-600",
  F: "from-purple-600 to-purple-700",
  unranked: "from-zinc-700 to-zinc-800",
};

const TIER_LABELS: Record<string, string> = {
  S: "S",
  A: "A",
  B: "B",
  C: "C",
  D: "D",
  F: "F",
  unranked: "???",
};

type Props = {
  tier: string;
  friends: Friend[];
  onEdit?: (friend: Friend) => void;
  onDelete?: (friendId: Id<"friends">) => void;
  disabled?: boolean;
};

export function TierRow({ tier, friends, onEdit, onDelete, disabled }: Props) {
  const { setNodeRef, isOver } = useDroppable({
    id: tier,
  });

  const sortedFriends = [...friends].sort((a, b) => a.order - b.order);

  return (
    <div className="flex min-h-[72px] w-full overflow-hidden rounded-xl border border-zinc-800/50 bg-zinc-900/50 shadow-sm transition-all hover:border-zinc-700/50 sm:min-h-[88px]">
      <div
        className={`flex w-12 shrink-0 items-center justify-center bg-gradient-to-b text-xl font-black text-white shadow-xl sm:w-16 sm:text-2xl ${TIER_COLORS[tier]}`}
      >
        {TIER_LABELS[tier]}
      </div>
      <div
        ref={setNodeRef}
        className={`flex min-h-[72px] flex-1 flex-wrap content-start gap-2 p-2 transition-all sm:p-3 ${isOver ? "bg-zinc-800/80" : "bg-transparent"
          }`}
      >
        <SortableContext
          items={sortedFriends.map((f) => f._id)}
          strategy={horizontalListSortingStrategy}
        >
          {sortedFriends.map((friend) => (
            <FriendCard
              key={friend._id}
              friend={friend}
              onEdit={onEdit}
              onDelete={onDelete}
              disabled={disabled}
            />
          ))}
          {sortedFriends.length === 0 && !isOver && (
            <div className="flex h-full min-h-[56px] w-full items-center justify-center text-[11px] font-medium text-zinc-600 italic">
              Empty tier
            </div>
          )}
        </SortableContext>
      </div>
    </div>
  );
}
