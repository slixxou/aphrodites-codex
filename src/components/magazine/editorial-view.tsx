
"use client";

import * as React from "react";
import type { Profile, Album, EditorialPost } from "@/lib/types";
import { useCollection, useMemoFirebase, useFirestore } from "@/firebase";
import { collection, query, orderBy, limit } from "firebase/firestore";
import MagazineHero from "./magazine-hero";
import AlbumCard from "./album-card";
import EditorialPostCard from "./editorial-post-card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Plus, BookOpen, Sparkles, Image as ImageIcon } from "lucide-react";
import AddAlbumDialog from "./add-album-dialog";
import AddEditorialPostDialog from "./add-post-dialog";

export default function EditorialView({ profiles, userId }: { profiles: Profile[], userId: string }) {
  const firestore = useFirestore();
  const [isAlbumDialogOpen, setIsAlbumDialogOpen] = React.useState(false);
  const [isPostDialogOpen, setIsPostDialogOpen] = React.useState(false);

  const albumsQuery = useMemoFirebase(() => {
    if (!userId) return null;
    return query(collection(firestore, "users", userId, "albums"), orderBy("createdAt", "desc"));
  }, [firestore, userId]);

  const postsQuery = useMemoFirebase(() => {
    if (!userId) return null;
    return query(collection(firestore, "users", userId, "posts"), orderBy("createdAt", "desc"), limit(20));
  }, [firestore, userId]);

  const { data: albums } = useCollection<Album>(albumsQuery);
  const { data: posts } = useCollection<EditorialPost>(postsQuery);

  const featuredProfiles = React.useMemo(() => {
    return [...profiles].sort(() => 0.5 - Math.random()).slice(0, 6);
  }, [profiles]);

  return (
    <main className="flex-1 pt-16 md:pt-20 bg-[#0a0a0a] min-h-screen text-white">
      <MagazineHero profiles={featuredProfiles} />

      <div className="container max-w-7xl mx-auto px-4 md:px-12 py-16 space-y-24 pb-40">
        {/* Actions */}
        <div className="flex flex-wrap gap-4 items-center justify-between border-b border-white/5 pb-8">
           <div className="space-y-1">
              <h2 className="text-4xl font-black uppercase tracking-tighter italic text-white flex items-center gap-4">
                <BookOpen className="h-8 w-8 text-primary" />
                Editorial Lab
              </h2>
              <p className="text-xs font-bold uppercase tracking-[0.3em] text-white/30">Curation de l'Excellence Féminine</p>
           </div>
           <div className="flex gap-4">
              <Button onClick={() => setIsAlbumDialogOpen(true)} variant="outline" className="rounded-full border-white/10 hover:bg-white/5 uppercase tracking-widest text-[10px] font-black h-12 px-8">
                <Plus className="h-4 w-4 mr-2" /> Créer Album
              </Button>
              <Button onClick={() => setIsPostDialogOpen(true)} className="rounded-full bg-primary hover:bg-primary/90 uppercase tracking-widest text-[10px] font-black h-12 px-8 shadow-2xl">
                <ImageIcon className="h-4 w-4 mr-2" /> Nouveau Post
              </Button>
           </div>
        </div>

        {/* Albums Section */}
        <section className="space-y-12">
           <div className="flex items-center gap-6">
              <h3 className="text-2xl font-black uppercase tracking-tighter italic">Collections Thématiques</h3>
              <div className="h-px flex-1 bg-white/5" />
           </div>
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {albums?.map(album => (
                <AlbumCard key={album.id} album={album} profiles={profiles} />
              ))}
              {albums?.length === 0 && (
                <div className="col-span-full py-20 text-center border-2 border-dashed border-white/5 rounded-3xl group hover:border-white/10 transition-all">
                  <p className="text-white/20 font-black uppercase tracking-widest italic mb-4">Aucune collection créée</p>
                  <Button onClick={() => setIsAlbumDialogOpen(true)} variant="link" className="text-primary uppercase text-xs font-black tracking-widest">Initialiser un Album</Button>
                </div>
              )}
           </div>
        </section>

        {/* Posts Section (Instagram Style) */}
        <section className="space-y-12">
           <div className="flex items-center gap-6">
              <h3 className="text-2xl font-black uppercase tracking-tighter italic">Chroniques du Codex</h3>
              <div className="h-px flex-1 bg-white/5" />
           </div>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-20 max-w-5xl mx-auto">
              {posts?.map(post => {
                const profile = profiles.find(p => p.id === post.profileId);
                return <EditorialPostCard key={post.id} post={post} profile={profile} />;
              })}
              {posts?.length === 0 && (
                <div className="col-span-full py-20 text-center text-white/20 italic uppercase tracking-widest text-[10px]">
                  Le fil d'actualité attend vos publications exclusives.
                </div>
              )}
           </div>
        </section>
      </div>

      <AddAlbumDialog open={isAlbumDialogOpen} onOpenChange={setIsAlbumDialogOpen} userId={userId} profiles={profiles} />
      <AddEditorialPostDialog open={isPostDialogOpen} onOpenChange={setIsPostDialogOpen} userId={userId} profiles={profiles} />
    </main>
  );
}
