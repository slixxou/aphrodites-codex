
"use client";

import * as React from "react";
import type { Profile, Album, EditorialPost } from "@/lib/types";
import { useCollection, useMemoFirebase, useFirestore, deleteDocumentNonBlocking } from "@/firebase";
import { collection, query, orderBy, limit, doc } from "firebase/firestore";
import MagazineHero from "./magazine-hero";
import AlbumCard from "./album-card";
import EditorialPostCard from "./editorial-post-card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Plus, Sparkles, ShoppingBag, Layers, Film } from "lucide-react";
import AddAlbumDialog from "./add-album-dialog";
import AddEditorialPostDialog from "./add-post-dialog";
import { toast } from "@/hooks/use-toast";

export default function EditorialView({ profiles, userId }: { profiles: Profile[], userId: string }) {
  const firestore = useFirestore();
  const [isAlbumDialogOpen, setIsAlbumDialogOpen] = React.useState(false);
  const [isPostDialogOpen, setIsPostDialogOpen] = React.useState(false);
  const [postToEdit, setPostToEdit] = React.useState<EditorialPost | null>(null);

  const albumsQuery = useMemoFirebase(() => {
    if (!userId) return null;
    return query(collection(firestore, "users", userId, "albums"), orderBy("createdAt", "desc"));
  }, [firestore, userId]);

  const postsQuery = useMemoFirebase(() => {
    if (!userId) return null;
    return query(collection(firestore, "users", userId, "posts"), orderBy("createdAt", "desc"), limit(40));
  }, [firestore, userId]);

  const { data: albums } = useCollection<Album>(albumsQuery);
  const { data: posts } = useCollection<EditorialPost>(postsQuery);

  const heroPosts = React.useMemo(() => {
    return posts?.slice(0, 10) || [];
  }, [posts]);

  const handleDeletePost = (postId: string) => {
    if (confirm("Voulez-vous vraiment supprimer cette chronique ?")) {
      const postRef = doc(firestore, "users", userId, "posts", postId);
      deleteDocumentNonBlocking(postRef);
      toast({ title: "Chronique supprimée" });
    }
  };

  const handleEditPost = (post: EditorialPost) => {
    setPostToEdit(post);
    setIsPostDialogOpen(true);
  };

  return (
    <main className="flex-1 pt-16 md:pt-20 bg-[#080808] min-h-screen text-white">
      {/* Luxury Header Bar */}
      <div className="bg-black/80 border-b border-white/5 py-4 px-12 flex items-center justify-between sticky top-[64px] md:top-[80px] z-[90] backdrop-blur-xl">
         <div className="flex items-center gap-10">
            <h2 className="text-[11px] font-black uppercase tracking-[0.5em] text-primary">Magazine Aphrodite</h2>
            <nav className="hidden lg:flex items-center gap-8 text-[9px] font-black uppercase tracking-widest text-white/40">
               <a href="#" className="text-white hover:text-primary transition-colors">Éditions</a>
               <a href="#" className="hover:text-primary transition-colors">Tendances</a>
               <a href="#" className="hover:text-primary transition-colors">Shopping</a>
            </nav>
         </div>
         <div className="flex items-center gap-6">
            <button onClick={() => setIsAlbumDialogOpen(true)} className="flex items-center gap-3 text-[9px] font-black uppercase tracking-widest hover:text-primary transition-all">
               <Plus className="h-3 w-3" /> Créer Collection
            </button>
            <div className="h-4 w-px bg-white/10"></div>
            <button 
              onClick={() => { setPostToEdit(null); setIsPostDialogOpen(true); }} 
              className="flex items-center gap-3 bg-white text-black px-5 py-2 text-[9px] font-black uppercase tracking-widest hover:bg-primary hover:text-white transition-all shadow-xl"
            >
               <Film className="h-3 w-3" /> Nouvelle Capture
            </button>
         </div>
      </div>

      <MagazineHero 
        posts={heroPosts} 
        profiles={profiles} 
        onEdit={handleEditPost}
        onDelete={handleDeletePost}
      />

      <div className="container max-w-7xl mx-auto px-4 md:px-12 py-24 space-y-40 pb-60">
        
        {/* Albums Section */}
        <section className="space-y-16">
           <div className="flex flex-col gap-4 border-l-2 border-primary pl-8">
              <h3 className="text-5xl font-black uppercase tracking-tighter italic">Collections Phares</h3>
              <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/30 italic">L'art de la sélection exclusive</p>
           </div>
           
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
              {albums?.map(album => (
                <AlbumCard key={album.id} album={album} profiles={profiles} />
              ))}
              {albums?.length === 0 && (
                <div className="col-span-full py-32 text-center bg-white/5 border border-dashed border-white/10 group cursor-pointer hover:border-primary/50 transition-all" onClick={() => setIsAlbumDialogOpen(true)}>
                  <Layers className="h-12 w-12 text-white/10 mx-auto mb-6 group-hover:text-primary transition-colors" />
                  <p className="text-white/20 font-black uppercase tracking-[0.2em] text-[10px]">Aucune collection active</p>
                </div>
              )}
           </div>
        </section>

        {/* Posts Section (Catalogue Adaptatif) */}
        <section className="space-y-20">
           <div className="text-center space-y-4">
              <h3 className="text-6xl font-black uppercase tracking-tighter italic">Les Chroniques</h3>
              <div className="flex items-center justify-center gap-4">
                 <div className="h-px w-20 bg-white/10"></div>
                 <Sparkles className="h-5 w-5 text-primary" />
                 <div className="h-px w-20 bg-white/10"></div>
              </div>
           </div>

           {/* Masonry-like grid using columns for adaptive heights */}
           <div className="columns-1 md:columns-2 gap-12 max-w-6xl mx-auto space-y-12">
              {posts?.map(post => {
                const profile = profiles.find(p => p.id === post.profileId);
                return (
                  <div key={post.id} className="break-inside-avoid mb-12">
                    <EditorialPostCard 
                      post={post} 
                      profile={profile} 
                      onEdit={handleEditPost}
                      onDelete={handleDeletePost}
                    />
                  </div>
                );
              })}
              {(!posts || posts.length === 0) && (
                <div className="col-span-full py-32 text-center text-white/10 font-black uppercase tracking-widest italic text-[12px]">
                   <ShoppingBag className="h-12 w-12 mx-auto mb-6 opacity-20" />
                   Votre catalogue est vide. Ajoutez vos premières captures exclusives.
                </div>
              )}
           </div>
        </section>
      </div>

      <AddAlbumDialog open={isAlbumDialogOpen} onOpenChange={setIsAlbumDialogOpen} userId={userId} profiles={profiles} />
      <AddEditorialPostDialog 
        open={isPostDialogOpen} 
        onOpenChange={setIsPostDialogOpen} 
        userId={userId} 
        profiles={profiles} 
        postToEdit={postToEdit}
      />
    </main>
  );
}
