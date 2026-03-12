
"use client";

import * as React from "react";
import { Plus } from "lucide-react";
import type { Profile, ProfileFormValues } from "@/lib/types";
import Header from "@/components/layout/header";
import { Button } from "@/components/ui/button";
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

  const filteredProfiles = React.useMemo(() => {
    let result = profiles || [];
    if (searchTerm) {
        const lowerSearch = searchTerm.toLowerCase();
        result = result.filter(profile => 
            profile.name.toLowerCase().includes(lowerSearch) ||
            (profile.otherPseudos && profile.otherPseudos.toLowerCase().includes(lowerSearch))
        );
    }
    return result;
  }, [profiles, searchTerm]);

  const potentialProfiles = React.useMemo(() => filteredProfiles.filter(p => p.potential), [filteredProfiles]);
  const newProfiles = React.useMemo(() => [...filteredProfiles].slice(0, 10), [filteredProfiles]);

  return (
    <div className="flex flex-col min-h-screen bg-[#141414]">
      <Header searchValue={searchTerm} onSearchChange={setSearchTerm}>
        <Button
          onClick={openAddDialog}
          variant="ghost"
          className="text-white hover:bg-white/10"
          size="sm"
        >
          <Plus className="h-5 w-5 mr-2" />
          Ajouter
        </Button>
      </Header>

      <main className="flex-1 space-y-[-50px] md:space-y-[-100px]">
        {/* Hero Section */}
        <ProfileHero 
           profiles={potentialProfiles.length > 0 ? potentialProfiles : newProfiles.slice(0, 5)} 
           onTogglePotential={handleTogglePotential}
           onMoreInfo={(p) => { setProfileToEdit(p); setIsDialogOpen(true); }}
        />

        {/* Rows Sections */}
        <div className="relative z-20 space-y-8 md:space-y-12 pb-24">
          <ProfileRow 
            title="Ma Liste" 
            profiles={potentialProfiles} 
            onTogglePotential={handleTogglePotential}
            onEdit={(p) => { setProfileToEdit(p); setIsDialogOpen(true); }}
            onDelete={setProfileToDelete}
          />
          
          <ProfileRow 
            title="Nouveautés sur Aphrodite" 
            profiles={newProfiles} 
            onTogglePotential={handleTogglePotential}
            onEdit={(p) => { setProfileToEdit(p); setIsDialogOpen(true); }}
            onDelete={setProfileToDelete}
          />

          <ProfileRow 
            title="Toutes les Muses" 
            profiles={filteredProfiles} 
            onTogglePotential={handleTogglePotential}
            onEdit={(p) => { setProfileToEdit(p); setIsDialogOpen(true); }}
            onDelete={setProfileToDelete}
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
        <div className="fixed inset-0 z-[200] bg-black/80 flex items-center justify-center animate-in fade-in">
            <div className="bg-muted p-8 rounded-lg max-w-sm w-full space-y-6">
               <h3 className="text-xl font-bold">Confirmer la suppression</h3>
               <p className="text-sm text-muted-foreground">Voulez-vous vraiment retirer {profileToDelete.name} du Codex ? Cette action est irréversible.</p>
               <div className="flex gap-4">
                  <Button variant="outline" className="flex-1" onClick={() => setProfileToDelete(null)}>Annuler</Button>
                  <Button variant="destructive" className="flex-1" onClick={handleDeleteProfile}>Supprimer</Button>
               </div>
            </div>
        </div>
      )}
    </div>
  );
}
