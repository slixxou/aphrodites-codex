"use client";

import * as React from "react";
import { PlusCircle } from "lucide-react";
import type { Profile, Attribute } from "@/lib/types";
import { initialProfiles } from "@/lib/data";
import Header from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import AddProfileDialog from "@/components/profile/add-profile-dialog";
import ProfileGallery from "@/components/profile/profile-gallery";
import FilterControls from "@/components/profile/filter-controls";

export default function Home() {
  const [profiles, setProfiles] = React.useState<Profile[]>(initialProfiles);
  const [isDialogOpen, setIsDialogOpen] = React.useState(false);
  const [activeFilters, setActiveFilters] = React.useState<Set<Attribute>>(
    new Set()
  );

  const handleAddProfile = (newProfileData: Omit<Profile, "id">) => {
    const newProfile: Profile = {
      id: `profile_${Date.now()}`,
      ...newProfileData,
    };
    setProfiles((prevProfiles) => [newProfile, ...prevProfiles]);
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
        <Button onClick={() => setIsDialogOpen(true)} variant="ghost" size="lg" className="gap-2">
          <PlusCircle />
          <span className="font-headline">Add Profile</span>
        </Button>
      </Header>
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row gap-8">
          <aside className="w-full md:w-64">
            <FilterControls
              activeFilters={activeFilters}
              onFilterChange={handleFilterChange}
            />
          </aside>
          <div className="flex-1">
            <ProfileGallery profiles={filteredProfiles} />
          </div>
        </div>
      </main>
      <AddProfileDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        onAddProfile={handleAddProfile}
      />
    </div>
  );
}
