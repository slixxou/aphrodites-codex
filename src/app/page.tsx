"use client";

import * as React from "react";
import { PlusCircle, Filter } from "lucide-react";
import type { Profile, Attribute, ProfileFormValues } from "@/lib/types";
import { initialProfiles } from "@/lib/data";
import Header from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import AddProfileDialog from "@/components/profile/add-profile-dialog";
import ProfileGallery from "@/components/profile/profile-gallery";
import FilterControls from "@/components/profile/filter-controls";
import { useSound } from "@/hooks/use-sound";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

export default function Home() {
  const [profiles, setProfiles] = React.useState<Profile[]>(initialProfiles);
  const [isDialogOpen, setIsDialogOpen] = React.useState(false);
  const [isFilterSheetOpen, setIsFilterSheetOpen] = React.useState(false);
  const [activeFilters, setActiveFilters] = React.useState<Set<Attribute>>(
    new Set()
  );

  const playClickSound = useSound();

  const handleAddProfile = (newProfileData: ProfileFormValues) => {
    const newProfile: Profile = {
      id: `profile_${Date.now()}`,
      name: newProfileData.name,
      imageUrl: newProfileData.imageUrl,
      attributes: newProfileData.attributes || [],
      potential: false,
      bio: newProfileData.bio,
    };
    setProfiles((prevProfiles) => [newProfile, ...prevProfiles]);
  };

  const handleTogglePotential = (profileId: string) => {
    setProfiles((profiles) =>
      profiles.map((p) =>
        p.id === profileId ? { ...p, potential: !p.potential } : p
      )
    );
  };

  const handleFilterChange = (attribute: Attribute, checked: boolean) => {
    setActiveFilters((prevFilters) => {
      const newFilters = new Set(prevFilters);
      if (checked) {
        newFilters.add(attribute);
      } else {
        newFilters.delete(attribute);
      }
      return newFilters;
    });
  };

  const filteredProfiles = React.useMemo(() => {
    if (activeFilters.size === 0) {
      return profiles;
    }
    return profiles.filter((profile) => {
      return Array.from(activeFilters).every((filter) =>
        profile.attributes.includes(filter)
      );
    });
  }, [profiles, activeFilters]);

  return (
    <div className="flex flex-col min-h-screen">
      <Header>
        <div className="flex items-center justify-end gap-2">
           <Sheet open={isFilterSheetOpen} onOpenChange={setIsFilterSheetOpen}>
            <SheetTrigger asChild>
              <Button
                onClick={() => playClickSound()}
                variant="outline"
                size="lg"
                className="gap-2"
              >
                <Filter />
                <span className="font-headline">Filter</span>
              </Button>
            </SheetTrigger>
            <SheetContent>
              <SheetHeader>
                <SheetTitle className="font-headline text-2xl">
                  Filter by Attribute
                </SheetTitle>
              </SheetHeader>
              <FilterControls
                activeFilters={activeFilters}
                onFilterChange={handleFilterChange}
              />
            </SheetContent>
          </Sheet>
          <Button
            onClick={() => {
              playClickSound();
              setIsDialogOpen(true);
            }}
            variant="ghost"
            size="lg"
            className="gap-2"
          >
            <PlusCircle />
            <span className="font-headline">Add Profile</span>
          </Button>
        </div>
      </Header>
      <main className="flex-1 container mx-auto px-4 py-8">
        <ProfileGallery
          profiles={filteredProfiles}
          onTogglePotential={handleTogglePotential}
        />
      </main>
      <AddProfileDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        onAddProfile={handleAddProfile}
      />
    </div>
  );
}
