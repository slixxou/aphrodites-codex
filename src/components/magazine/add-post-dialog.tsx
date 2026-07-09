
"use client";

import * as React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { Profile } from "@/lib/types";
import { addDocumentNonBlocking, useFirestore } from "@/firebase";
import { collection, serverTimestamp } from "firebase/firestore";
import { toast } from "@/hooks/use-toast";
import Image from "next/image";
import { Check, ImagePlus, Loader2, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export default function AddEditorialPostDialog({ 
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
  const [profileId, setProfileId] = React.useState("");
  const [imageUrl, setImageUrl] = React.useState("");
  const [caption, setCaption] = React.useState("");
  const [tagsInput, setTagsInput] = React.useState("");
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const handleSubmit = async () => {
    if (!profileId || !imageUrl || !caption) {
      toast({ variant: "destructive", title: "Champs requis", description: "Muse, image et légende obligatoires." });
      return;
    }
    setIsSubmitting(true);
    try {
      const postsCol = collection(firestore, "users", userId, "posts");
      const tags = tagsInput.split(',').map(t => t.trim().toLowerCase()).filter(t => t !== "");
      await addDocumentNonBlocking(postsCol, {
        profileId,
        imageUrl,
        caption,
        tags,
        createdAt: serverTimestamp()
      });
      toast({ title: "Post Publié", description: "Votre chronique a été ajoutée au flux." });
      onOpenChange(false);
      reset();
    } catch (e) { console.error(e); }
    finally { setIsSubmitting(false); }
  };

  const reset = () => {
    setProfileId("");
    setImageUrl("");
    setCaption("");
    setTagsInput("");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl bg-[#0a0a0a] border-white/10 p-0 overflow-hidden flex flex-col h-[85vh]">
        <DialogHeader className="p-8 border-b border-white/5">
          <DialogTitle className="text-3xl font-black uppercase tracking-tighter italic text-primary flex items-center gap-4">
            <ImagePlus className="h-8 w-8" />
            Nouvelle Chronique
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto p-8 space-y-10">
          <div className="space-y-4">
             <label className="text-[10px] font-black uppercase tracking-widest text-white/40">Choisir la Muse</label>
             <ScrollArea className="h-[150px] border border-white/5 rounded-xl bg-black/40">
                <div className="flex flex-wrap gap-4 p-4">
                   {profiles.map(p => (
                     <div 
                       key={p.id} 
                       onClick={() => setProfileId(p.id)}
                       className={cn("flex flex-col items-center gap-2 p-2 rounded-xl transition-all border", profileId === p.id ? "bg-primary/20 border-primary/50" : "bg-white/5 border-transparent hover:border-white/20")}
                     >
                       <div className="h-14 w-14 rounded-full overflow-hidden relative border border-white/10">
                          <Image src={p.imageUrl} alt="" fill className="object-cover" />
                       </div>
                       <span className="text-[9px] font-bold uppercase tracking-widest truncate w-16 text-center">{p.name}</span>
                     </div>
                   ))}
                </div>
             </ScrollArea>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
             <div className="space-y-6">
                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-widest text-white/40">URL de l'Instant Capturé</label>
                   <Input value={imageUrl} onChange={e => setImageUrl(e.target.value)} placeholder="Lien direct..." className="bg-white/5 border-white/10" />
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-widest text-white/40">Hashtags (séparés par virgules)</label>
                   <Input value={tagsInput} onChange={e => setTagsInput(e.target.value)} placeholder="beaute, elegance, mystere..." className="bg-white/5 border-white/10" />
                </div>
             </div>
             <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-white/40">Récit Editorial</label>
                <Textarea value={caption} onChange={e => setCaption(e.target.value)} placeholder="Dites au monde pourquoi ce moment est éternel..." className="bg-white/5 border-white/10 min-h-[160px] text-lg italic" />
             </div>
          </div>

          {imageUrl && (
            <div className="relative aspect-video rounded-2xl overflow-hidden border border-white/10">
               <Image src={imageUrl} alt="Preview" fill className="object-cover" />
               <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-6">
                  <span className="text-white text-xs font-bold uppercase tracking-widest flex items-center gap-2"><Sparkles className="h-4 w-4" /> Aperçu du Post</span>
               </div>
            </div>
          )}
        </div>

        <DialogFooter className="p-8 border-t border-white/5 bg-black/20">
           <Button onClick={handleSubmit} disabled={isSubmitting} className="w-full h-14 bg-white text-black hover:bg-white/90 font-black uppercase tracking-widest shadow-2xl">
             {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : "Publier l'Exclusivité"}
           </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
