
"use client";

import * as React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Checkbox } from "@/components/ui/checkbox";
import type { Profile } from "@/lib/types";
import { addDocumentNonBlocking, useFirestore } from "@/firebase";
import { collection, serverTimestamp } from "firebase/firestore";
import { toast } from "@/hooks/use-toast";
import Image from "next/image";
import { Check, FolderPlus, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export default function AddAlbumDialog({ 
  open, 
  onOpenChange, 
  userId, 
  profiles 
}: { 
  open: boolean, 
  onOpenChange: (o: boolean) => void, 
  userId: string, 
  profiles: Profile[] 
}) {
  const firestore = useFirestore();
  const [title, setTitle] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [coverUrl, setCoverUrl] = React.useState("");
  const [selectedIds, setSelectedIds] = React.useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const handleSubmit = async () => {
    if (!title || !coverUrl || selectedIds.length === 0) {
      toast({ variant: "destructive", title: "Formulaire incomplet", description: "Titre, couverture et au moins une muse requis." });
      return;
    }
    setIsSubmitting(true);
    try {
      const albumsCol = collection(firestore, "users", userId, "albums");
      await addDocumentNonBlocking(albumsCol, {
        title,
        description,
        coverUrl,
        profileIds: selectedIds,
        createdAt: serverTimestamp()
      });
      toast({ title: "Album Créé", description: `La collection ${title} est prête.` });
      onOpenChange(false);
      reset();
    } catch (e) {
      console.error(e);
    } finally {
      setIsSubmitting(false);
    }
  };

  const reset = () => {
    setTitle("");
    setDescription("");
    setCoverUrl("");
    setSelectedIds([]);
  };

  const toggleProfile = (id: string) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl bg-[#0a0a0a] border-white/10 p-0 overflow-hidden flex flex-col h-[80vh]">
        <DialogHeader className="p-8 border-b border-white/5">
          <DialogTitle className="text-3xl font-black uppercase tracking-tighter italic text-primary flex items-center gap-4">
            <FolderPlus className="h-8 w-8" />
            Initialiser une Collection
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto p-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-6">
               <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-white/40">Titre de la Collection</label>
                  <Input value={title} onChange={e => setTitle(e.target.value)} placeholder="Ex: Divinités Slaves" className="bg-white/5 border-white/10" />
               </div>
               <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-white/40">Lien Image de Couverture</label>
                  <Input value={coverUrl} onChange={e => setCoverUrl(e.target.value)} placeholder="URL https://..." className="bg-white/5 border-white/10" />
               </div>
               <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-white/40">Concept Editorial</label>
                  <Textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Décrivez l'ambiance..." className="bg-white/5 border-white/10 min-h-[100px]" />
               </div>
            </div>

            <div className="space-y-4">
               <label className="text-[10px] font-black uppercase tracking-widest text-white/40">Sélectionner les Muses ({selectedIds.length})</label>
               <ScrollArea className="h-[300px] border border-white/5 rounded-xl bg-black/40">
                  <div className="p-4 space-y-2">
                    {profiles.map(p => (
                      <div 
                        key={p.id} 
                        onClick={() => toggleProfile(p.id)}
                        className={cn("flex items-center gap-4 p-2 rounded-lg cursor-pointer transition-all", selectedIds.includes(p.id) ? "bg-primary/20 border border-primary/30" : "hover:bg-white/5 border border-transparent")}
                      >
                        <div className="h-10 w-10 rounded-full overflow-hidden relative border border-white/10">
                           <Image src={p.imageUrl} alt="" fill className="object-cover" />
                        </div>
                        <span className="text-sm font-bold uppercase tracking-wider flex-1">{p.name}</span>
                        {selectedIds.includes(p.id) && <Check className="h-4 w-4 text-primary" />}
                      </div>
                    ))}
                  </div>
               </ScrollArea>
            </div>
          </div>
        </div>

        <DialogFooter className="p-8 border-t border-white/5 bg-black/20">
           <Button onClick={handleSubmit} disabled={isSubmitting} className="w-full h-12 bg-primary hover:bg-primary/90 text-white font-black uppercase tracking-widest">
             {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : "Créer l'Album Exclusif"}
           </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
