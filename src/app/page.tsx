"use client";

import * as React from "react";
import type { Profile, ProfileFormValues } from "@/lib/types";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import ProfileHero from "@/components/profile/profile-hero";
import ProfileRow from "@/components/profile/profile-row";
import ProfileFormDialog from "@/components/profile/add-profile-dialog";
import { useSound } from "@/hooks/use-sound";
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

/**
 * Shuffles an array randomly.
 */
function shuffleArray<T>(array: T[]): T[] {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
}

export default function Home() {
  const auth = useAuth();
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();

  const [isDialogOpen, setIsDialogOpen] = React.useState(false);
  const [profileToEdit, setProfileToEdit] = React.useState<Profile | null>(null);
  const [profileToDelete, setProfileToDelete] = React.useState<Profile | null>(null);
  const [searchTerm, setSearchTerm] = React.useState("");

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

  // Randomized profiles for sections
  const allProfiles = React.useMemo(() => {
    let result = profiles || [];
    if (searchTerm) {
        const lowerSearch = searchTerm.toLowerCase();
        result = result.filter(profile => 
            profile.name.toLowerCase().includes(lowerSearch) ||
            (profile.otherPseudos && profile.otherPseudos.toLowerCase().includes(lowerSearch))
        );
    }
    return shuffleArray(result);
  }, [profiles, searchTerm]);

  // The hero can now contain ANY profile, with favorites prioritized if desired, 
  // but showing a mix as requested.
  const heroProfiles = React.useMemo(() => {
    return [...allProfiles].slice(0, 10);
  }, [allProfiles]);

  const potentialProfiles = React.useMemo(() => 
    shuffleArray(allProfiles.filter(p => p.potential)), 
  [allProfiles]);

  const recentProfiles = React.useMemo(() => 
    [...allProfiles].slice(0, 12), 
  [allProfiles]);

  const suggestedProfiles = React.useMemo(() => 
    shuffleArray([...allProfiles]), 
  [allProfiles]);

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header 
        searchValue={searchTerm} 
        onSearchChange={setSearchTerm} 
        onAddClick={openAddDialog}
      />

      {/* Main content shifted down to clear fixed header */}
      <main className="flex-1 pt-16 md:pt-20 overflow-x-hidden">
        {/* Hero Section - The immersive billboard */}
        <ProfileHero 
           profiles={heroProfiles} 
           onTogglePotential={handleTogglePotential}
           onMoreInfo={(p) => { setProfileToEdit(p); setIsDialogOpen(true); }}
        />

        {/* Content Rows - Positioned below the hero banner */}
        <div className="relative z-20 mt-10 pb-32 space-y-16">
          <ProfileRow 
            title="Ma Liste de Muses" 
            profiles={potentialProfiles} 
            onTogglePotential={handleTogglePotential}
            onEdit={(p) => { setProfileToEdit(p); setIsDialogOpen(true); }}
            onDelete={setProfileToDelete}
          />
          
          <ProfileRow 
            title="Récemment Ajoutées" 
            profiles={recentProfiles} 
            onTogglePotential={handleTogglePotential}
            onEdit={(p) => { setProfileToEdit(p); setIsDialogOpen(true); }}
            onDelete={setProfileToDelete}
          />

          <ProfileRow 
            title="Suggestions pour Vous" 
            profiles={suggestedProfiles} 
            onTogglePotential={handleTogglePotential}
            onEdit={(p) => { setProfileToEdit(p); setIsDialogOpen(true); }}
            onDelete={setProfileToDelete}
          />

          <ProfileRow 
            title="Tout le Codex" 
            profiles={allProfiles} 
            onTogglePotential={handleTogglePotential}
            onEdit={(p) => { setProfileToEdit(p); setIsDialogOpen(true); }}
            onDelete={setProfileToDelete}
          />
        </div>
      </main>

      <Footer />

      <ProfileFormDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        onAddProfile={handleAddProfile}
        onUpdateProfile={handleUpdateProfile}
        profileToEdit={profileToEdit}
      />

      {profileToDelete && (
        <div className="fixed inset-0 z-[200] bg-black/90 flex items-center justify-center animate-fade-in backdrop-blur-sm">
            <div className="bg-card p-10 rounded-lg max-w-md w-full space-y-8 border border-white/5 shadow-2xl">
               <h3 className="text-2xl font-bold tracking-tight">Retirer du Codex ?</h3>
               <p className="text-sm text-muted-foreground leading-relaxed">Voulez-vous vraiment retirer {profileToDelete.name} de votre collection ? Cette action est définitive.</p>
               <div className="flex gap-4">
                  <button className="flex-1 bg-white/10 hover:bg-white/20 text-white font-bold py-3 rounded transition-all" onClick={() => setProfileToDelete(null)}>Annuler</button>
                  <button className="flex-1 bg-primary hover:bg-primary/90 text-white font-bold py-3 rounded transition-all" onClick={handleDeleteProfile}>Supprimer</button>
               </div>
            </div>
        </div>
      )}
    </div>
  );
}
