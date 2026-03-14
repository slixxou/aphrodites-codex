"use client";

import * as React from "react";
import type { Profile } from "@/lib/types";
import ProfileCard from "./profile-card";
import { ChevronLeft, ChevronRight } from "lucide-react";

type ProfileRowProps = {
  title: string;
  profiles: Profile[];
  onTogglePotential: (id: string, currentPotential: boolean) => void;
  onEdit: (profile: Profile) => void;
  onDelete: (profile: Profile) => void;
  onHover?: (id: string | null) => void;
};

export default function ProfileRow({
  title,
  profiles,
  onTogglePotential,
  onEdit,
  onDelete,
  onHover
}: ProfileRowProps) {
  const rowRef = React.useRef<HTMLDivElement>(null);
  const [showArrows, setShowArrows] = React.useState(false);

  const scroll = (direction: 'left' | 'right') => {
    if (rowRef.current) {
      const { scrollLeft, clientWidth } = rowRef.current;
      const scrollTo = direction === 'left' ? scrollLeft - clientWidth * 0.8 : scrollLeft + clientWidth * 0.8;
      rowRef.current.scrollTo({ left: scrollTo, behavior: 'smooth' });
    }
  };

  if (profiles.length === 0) return null;

  return (
    <div 
      className="space-y-4 px-4 md:px-12 relative group mb-12"
      onMouseEnter={() => setShowArrows(true)}
      onMouseLeave={() => setShowArrows(false)}
    >
      <h2 className="text-xl md:text-2xl font-bold tracking-tight text-white/90 italic">
        {title}
      </h2>

      <div className="relative">
        {showArrows && (
          <>
            <button
              onClick={() => scroll('left')}
              className="absolute left-[-20px] md:left-[-50px] top-0 bottom-8 z-40 bg-black/60 hover:bg-black/80 w-10 md:w-12 flex items-center justify-center transition-all opacity-0 group-hover:opacity-100"
            >
              <ChevronLeft className="h-8 w-8 text-white" />
            </button>
            <button
              onClick={() => scroll('right')}
              className="absolute right-[-20px] md:right-[-50px] top-0 bottom-8 z-40 bg-black/60 hover:bg-black/80 w-10 md:w-12 flex items-center justify-center transition-all opacity-0 group-hover:opacity-100"
            >
              <ChevronRight className="h-8 w-8 text-white" />
            </button>
          </>
        )}

        <div
          ref={rowRef}
          className="flex gap-2 md:gap-4 overflow-x-auto no-scrollbar scroll-smooth pb-8 pt-4 px-1"
        >
          {profiles.map((profile) => (
            <div key={profile.id} className="min-w-[140px] sm:min-w-[180px] md:min-w-[240px] lg:min-w-[280px]">
              <ProfileCard
                profile={profile}
                allProfiles={profiles}
                onTogglePotential={onTogglePotential}
                onEdit={onEdit}
                onDelete={onDelete}
                onHover={onHover}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
