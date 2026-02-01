"use client";

import * as React from "react";
import { PlusCircle, Filter } from "lucide-react";
import type { Profile, Attribute, ProfileFormValues } from "@/lib/types";
import Header from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import ProfileFormDialog from "@/components/profile/add-profile-dialog";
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
import { collection, query, orderBy, doc } from "firebase/firestore";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";


export default function Home() {
  const auth = useAuth();
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();

  const [isFormOpen, setIsFormOpen] = React.useState(false);
  const [profileToEdit, setProfileToEdit] = React.useState<Profile | null>(null);
  const [profileToDelete, setProfileToDelete] = React.useState<Profile | null>(null);

  const [isFilterSheetOpen, setIsFilterSheetOpen] = React.useState(false);
  const [activeFilters, setActiveFilters] = React.useState<Set<Attribute>>(
    new Set()
  );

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

  const handleAddProfile = (newProfileData: ProfileFormValues) => {
    if (!user || !profilesCollection) return;
    const newProfile = {
      ...newProfileData,
      userId: user.uid,
      potential: false,
      position: Date.now(),
      attributes: newProfileData.attributes || [],
    };
    addDocumentNonBlocking(profilesCollection, newProfile);
  };
  
  const handleUpdateProfile = (updatedProfile: Profile) => {
    if (!user || !profilesCollection) return;
    const docRef = doc(profilesCollection, updatedProfile.id);
    const { id, ...dataToUpdate } = updatedProfile;
    updateDocumentNonBlocking(docRef, dataToUpdate);
  };

  const handleDeleteProfile = (profileId: string) => {
    if (!user || !profilesCollection) return;
    const docRef = doc(profilesCollection, profileId);
    deleteDocumentNonBlocking(docRef);
    setProfileToDelete(null);
  };

  const handleTogglePotential = (profileId: string, currentPotential: boolean) => {
    if (!user) return;
    const docRef = doc(firestore, "users", user.uid, "profiles", profileId);
    updateDocumentNonBlocking(docRef, { potential: !currentPotential });
  };
  
  const openEditDialog = (profile: Profile) => {
    setProfileToEdit(profile);
    setIsFormOpen(true);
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
    const activeList = profiles || [];
    if (activeFilters.size === 0) {
      return activeList;
    }
    return activeList.filter((profile) => {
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
              setProfileToEdit(null);
              setIsFormOpen(true);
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
          isLoading={isUserLoading || isLoadingProfiles}
          onTogglePotential={handleTogglePotential}
          onEdit={openEditDialog}
          onDelete={(profile) => setProfileToDelete(profile)}
        />
      </main>
      <ProfileFormDialog
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        onAddProfile={handleAddProfile}
        onUpdateProfile={handleUpdateProfile}
        profileToEdit={profileToEdit}
      />
       <AlertDialog open={!!profileToDelete} onOpenChange={() => setProfileToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the
              profile for {profileToDelete?.name}.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => handleDeleteProfile(profileToDelete!.id)}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
