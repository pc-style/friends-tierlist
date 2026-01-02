"use client";

import { useState } from "react";
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  DragOverEvent,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  closestCenter,
  defaultDropAnimationSideEffects,
} from "@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { TierRow } from "./TierRow";
import { FriendCard, Friend } from "./FriendCard";
import { AddFriendModal } from "./AddFriendModal";

const TIERS = ["S", "A", "B", "C", "D", "F", "unranked"] as const;

type Props = {
  userId: Id<"users">;
};

export function TierList({ userId }: Props) {
  const friends = useQuery(api.friends.list, { userId }) ?? [];
  const reorderFriends = useMutation(api.friends.reorder);
  const removeFriend = useMutation(api.friends.remove);

  const [activeId, setActiveId] = useState<Id<"friends"> | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingFriend, setEditingFriend] = useState<Friend | null>(null);

  // Local state for optimistic updates during drag
  const [localFriends, setLocalFriends] = useState<Friend[] | null>(null);
  const displayFriends = localFriends || friends;

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 250,
        tolerance: 5,
      },
    })
  );

  const friendsByTier = TIERS.reduce(
    (acc, tier) => {
      acc[tier] = displayFriends.filter((f) => f.tier === tier).sort((a, b) => a.order - b.order);
      return acc;
    },
    {} as Record<string, Friend[]>
  );

  const activeFriend = activeId
    ? displayFriends.find((f) => f._id === activeId)
    : null;

  function handleDragStart(event: DragStartEvent) {
    setActiveId(event.active.id as Id<"friends">);
    setLocalFriends([...friends]);
  }

  function handleDragOver(event: DragOverEvent) {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id as Id<"friends">;
    const overId = over.id;

    const activeFriend = displayFriends.find((f) => f._id === activeId);
    if (!activeFriend) return;

    // Is it over a tier row or another friend?
    const isOverTier = TIERS.includes(overId as any);
    const overFriend = displayFriends.find((f) => f._id === overId);

    const targetTier = isOverTier ? (overId as string) : overFriend?.tier;
    if (!targetTier) return;

    if (activeFriend.tier !== targetTier) {
      setLocalFriends((prev) => {
        if (!prev) return prev;
        const newFriends = prev.map((f) => {
          if (f._id === activeId) {
            return { ...f, tier: targetTier as Friend["tier"] };
          }
          return f;
        });
        return newFriends;
      });
    }
  }

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    setActiveId(null);

    if (!over) {
      setLocalFriends(null);
      return;
    }

    const activeId = active.id as Id<"friends">;
    const overId = over.id;

    const isOverTier = TIERS.includes(overId as any);
    const overFriend = displayFriends.find((f) => f._id === overId);
    const targetTier = isOverTier ? (overId as string) : overFriend?.tier;

    if (!targetTier) {
      setLocalFriends(null);
      return;
    }

    // Determine the new order in the target tier
    const tierFriends = displayFriends
      .filter((f) => f.tier === targetTier)
      .sort((a, b) => a.order - b.order);

    const activeIndex = tierFriends.findIndex((f) => f._id === activeId);
    let overIndex = isOverTier
      ? tierFriends.length
      : tierFriends.findIndex((f) => f._id === overId);

    // If moving within the same tier
    const oldTier = friends.find(f => f._id === activeId)?.tier;

    let finalFriendsInTier: Friend[];
    if (oldTier === targetTier) {
      finalFriendsInTier = arrayMove(tierFriends, activeIndex, overIndex);
    } else {
      // Moving to a new tier
      finalFriendsInTier = [...tierFriends];
      const activeFriendOriginal = friends.find(f => f._id === activeId);
      if (activeFriendOriginal) {
        finalFriendsInTier.splice(overIndex, 0, { ...activeFriendOriginal, tier: targetTier as Friend["tier"] });
      }
    }

    await reorderFriends({
      userId,
      friendId: activeId,
      tier: targetTier as (typeof TIERS)[number],
      newOrder: finalFriendsInTier.map(f => f._id),
    });

    setLocalFriends(null);
  }

  async function handleDelete(friendId: Id<"friends">) {
    if (confirm("Remove this friend from the tier list?")) {
      await removeFriend({ userId, friendId });
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Friends Tier List</h1>
        <button
          onClick={() => setShowAddModal(true)}
          className="group relative flex items-center gap-2 overflow-hidden rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-lg transition-all hover:bg-blue-500 hover:shadow-blue-500/25 active:scale-95"
        >
          <svg className="h-5 w-5 transition-transform group-hover:rotate-90" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add Friend
        </button>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <div className="flex flex-col gap-3">
          {TIERS.map((tier) => (
            <TierRow
              key={tier}
              tier={tier}
              friends={friendsByTier[tier]}
              onEdit={setEditingFriend}
              onDelete={handleDelete}
            />
          ))}
        </div>

        <DragOverlay dropAnimation={{
          sideEffects: defaultDropAnimationSideEffects({
            styles: {
              active: {
                opacity: "0.5",
              },
            },
          }),
        }}>
          {activeFriend && (
            <div className="scale-105 rotate-2 transition-transform">
              <FriendCard friend={activeFriend} disabled />
            </div>
          )}
        </DragOverlay>
      </DndContext>

      {(showAddModal || editingFriend) && (
        <AddFriendModal
          userId={userId}
          friend={editingFriend}
          onClose={() => {
            setShowAddModal(false);
            setEditingFriend(null);
          }}
        />
      )}
    </div>
  );
}
