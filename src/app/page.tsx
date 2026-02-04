
"use client";

import * as React from "react";
import { Filter, Plus, Star, StarOff } from "lucide-react";
import type { Profile, Attribute, ProfileFormValues } from "@/lib/types";
import Header from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import ProfileGallery from "@/components/profile/profile-gallery";
import FilterControls from "@/components/profile/filter-controls";
import ProfileFormDialog from "@/components/profile/add-profile-dialog";
import { useSound } from "@/hooks/use-sound";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  useUser,
  useAuth,
  useFirestore,
  useCollection,
  useMemoFirebase,
  initiateAnonymousSignIn,
  addDocumentNonBlocking,
  updateDocumentNonBlocking,
  deleteDocumentNonBlocking
} from "@/firebase";
import { collection, query, orderBy, doc, serverTimestamp } from "firebase/firestore";
import { cn } from "@/lib/utils";

export default function Home() {
  const auth = useAuth();
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();

  const [isDialogOpen, setIsDialogOpen] = React.useState(false);
  const [profileToEdit, setProfileToEdit] = React.useState<Profile | null>(null);
  const [profileToDelete, setProfileToDelete] = React.useState<Profile | null>(null);

  const [isFilterSheetOpen, setIsFilterSheetOpen] = React.useState(false);
  const [activeFilters, setActiveFilters] = React.useState<Set<Attribute>>(new Set());
  const [searchTerm, setSearchTerm] = React.useState("");
  const [showOnlyPotential, setShowOnlyPotential] = React.useState(false);

  const playClickSound = useSound();

  React.useEffect(() => {
    if (!user && !isUserLoading) {
      initiateAnonymousSignIn(auth);
    }
  }, [user, isUserLoading, auth]);

  const profilesCollection = useMemoFirebase(() => {
    if (!user) return null;
    return collection(firestore, "users", user.uid, "profiles");
  }, [firestore, user]);

  const profilesQuery = useMemoFirebase(
    () => (profilesCollection ? query(profilesCollection, orderBy("position", "desc")) : null),
    [profilesCollection]
  );

  const { data: profiles, isLoading: isLoadingProfiles } = useCollection<Profile>(profilesQuery);

  const handleAddProfile = (data: ProfileFormValues) => {
    if (!user || !profilesCollection) return;
    
    const newProfile = {
      ...data,
      userId: user.uid,
      potential: false,
      position: (profiles?.length || 0) + 1,
      createdAt: serverTimestamp(),
    };
    
    addDocumentNonBlocking(profilesCollection, newProfile);
    playClickSound();
  };

  const handleUpdateProfile = (updatedProfile: Profile) => {
    if (!user || !profilesCollection) return;
    const docRef = doc(profilesCollection, updatedProfile.id);
    const { id, ...dataToUpdate } = updatedProfile;
    updateDocumentNonBlocking(docRef, dataToUpdate);
    playClickSound();
  };

  const handleDeleteProfile = () => {
    if (!user || !profilesCollection || !profileToDelete) return;
    const docRef = doc(profilesCollection, profileToDelete.id);
    deleteDocumentNonBlocking(docRef);
    setProfileToDelete(null);
    playClickSound();
  };

  const handleTogglePotential = (profileId: string, currentPotential: boolean) => {
    if (!user) return;
    const docRef = doc(firestore, "users", user.uid, "profiles", profileId);
    updateDocumentNonBlocking(docRef, { potential: !currentPotential });
    playClickSound();
  };
  
  const openAddDialog = () => {
    setProfileToEdit(null);
    setIsDialogOpen(true);
    playClickSound();
  };

  const openEditDialog = (profile: Profile) => {
    setProfileToEdit(profile);
    setIsDialogOpen(true);
    playClickSound();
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
    let result = profiles || [];
    
    if (showOnlyPotential) {
      result = result.filter(p => p.potential);
    }

    if (searchTerm) {
        const lowerSearch = searchTerm.toLowerCase();
        result = result.filter(profile => 
            profile.name.toLowerCase().includes(lowerSearch) ||
            (profile.otherPseudos && profile.otherPseudos.toLowerCase().includes(lowerSearch))
        );
    }
    
    if (activeFilters.size > 0) {
      result = result.filter((profile) => {
        return Array.from(activeFilters).every((filter) =>
          profile.attributes.includes(filter)
        );
      });
    }

    return result;
  }, [profiles, activeFilters, searchTerm, showOnlyPotential]);

  return (
    <div className="flex flex-col min-h-screen">
      <Header searchValue={searchTerm} onSearchChange={setSearchTerm}>
        <div className="flex items-center justify-end gap-2">
          <Button
            onClick={() => {
              setShowOnlyPotential(!showOnlyPotential);
              playClickSound();
            }}
            variant={showOnlyPotential ? "default" : "outline"}
            size="lg"
            className={cn("gap-2 transition-all", showOnlyPotential && "bg-yellow-500 hover:bg-yellow-600 text-white")}
          >
            {showOnlyPotential ? <Star className="h-5 w-5 fill-current" /> : <StarOff className="h-5 w-5" />}
            <span className="font-headline hidden sm:inline">Potentials</span>
          </Button>

          <Sheet open={isFilterSheetOpen} onOpenChange={setIsFilterSheetOpen}>
            <SheetTrigger asChild>
              <Button
                onClick={() => playClickSound()}
                variant="outline"
                size="lg"
                className="gap-2"
              >
                <Filter className="h-5 w-5" />
                <span className="font-headline hidden sm:inline">Filter</span>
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
            onClick={openAddDialog}
            className="rounded-full h-11 px-6 gap-2"
          >
            <Plus className="h-5 w-5" />
            <span className="font-headline text-lg">Add Muse</span>
          </Button>
        </div>
      </Header>

      <main className="flex-1 container mx-auto px-4 py-8 space-y-12">
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-3xl tracking-wide">
              {showOnlyPotential ? "Featured Muses" : "The Codex"}
            </h2>
            <p className="text-muted-foreground italic font-body">
              {filteredProfiles.length} muses found
            </p>
          </div>
          <ProfileGallery
            profiles={filteredProfiles}
            isLoading={isUserLoading || isLoadingProfiles}
            onTogglePotential={handleTogglePotential}
            onEdit={openEditDialog}
            onDelete={(profile) => setProfileToDelete(profile)}
          />
        </div>
      </main>

      <ProfileFormDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        onAddProfile={handleAddProfile}
        onUpdateProfile={handleUpdateProfile}
        profileToEdit={profileToEdit}
      />

      {profileToDelete && (
        <div className="fixed inset-0 z-[100] bg-black/80 flex items-center justify-center animate-in fade-in-0">
            <div className="delete-card">
            <div className="delete-card-content">
                <p className="delete-card-heading">Delete Profile?</p>
                <p className="delete-card-description">This action cannot be undone. This will permanently delete the profile for {profileToDelete?.name}.</p>
            </div>
            <div className="delete-card-button-wrapper">
                <button className="delete-card-button secondary" onClick={() => setProfileToDelete(null)}>Cancel</button>
                <button className="delete-card-button primary" onClick={handleDeleteProfile}>Delete</button>
            </div>
            <button className="delete-exit-button" onClick={() => setProfileToDelete(null)}>
                <svg height="20px" viewBox="0 0 384 512">
                <path
                    d="M342.6 150.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L192 210.7 86.6 105.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3L146.7 256 41.4 361.4c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L192 301.3 297.4 406.6c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L237.3 256 342.6 150.6z"
                ></path>
                </svg>
            </button>
            </div>
        </div>
      )}
    </div>
  );
}
