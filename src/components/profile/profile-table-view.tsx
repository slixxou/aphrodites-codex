
"use client";

import * as React from "react";
import type { Profile } from "@/lib/types";
import { getCountryByCode, COUNTRIES } from "@/lib/countries";
import { updateDocumentNonBlocking } from "@/firebase";
import { doc, Firestore } from "firebase/firestore";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Instagram, Link2, Globe, User, Diamond } from "lucide-react";
import { isProfilePerfect } from "@/lib/types";
import Image from "next/image";

export default function ProfileTableView({ 
  profiles, 
  db, 
  userId 
}: { 
  profiles: Profile[], 
  db: Firestore, 
  userId: string 
}) {
  const handleUpdate = (id: string, field: string, value: any) => {
    const docRef = doc(db, "users", userId, "profiles", id);
    updateDocumentNonBlocking(docRef, { [field]: value });
  };

  return (
    <div className="min-h-screen bg-background pt-24 px-8 md:px-12 pb-20">
      <div className="max-w-none mx-auto space-y-8">
        <header className="flex items-center justify-between border-b border-white/5 pb-8">
          <div>
            <h1 className="text-4xl font-black uppercase tracking-tighter italic text-white">Focus Tableur</h1>
            <p className="text-sm text-muted-foreground font-medium uppercase tracking-widest mt-1">Édition rapide du Codex</p>
          </div>
          <div className="flex gap-4">
            <div className="px-4 py-2 bg-white/5 rounded border border-white/10 text-[10px] font-bold uppercase tracking-widest text-white/60">
              {profiles.length} Muses Indexées
            </div>
          </div>
        </header>

        <div className="rounded-xl border border-white/5 bg-card/30 backdrop-blur-xl overflow-hidden shadow-2xl">
          <Table>
            <TableHeader className="bg-white/5">
              <TableRow className="hover:bg-transparent border-white/5">
                <TableHead className="w-[60px]"></TableHead>
                <TableHead className="w-[180px] text-[10px] font-black uppercase tracking-widest text-white/40">Nom</TableHead>
                <TableHead className="w-[140px] text-[10px] font-black uppercase tracking-widest text-white/40">Pseudos</TableHead>
                <TableHead className="w-[180px] text-[10px] font-black uppercase tracking-widest text-white/40">Nation 1</TableHead>
                <TableHead className="w-[180px] text-[10px] font-black uppercase tracking-widest text-white/40">Nation 2</TableHead>
                <TableHead className="w-[150px] text-[10px] font-black uppercase tracking-widest text-white/40">Instagram</TableHead>
                <TableHead className="w-[150px] text-[10px] font-black uppercase tracking-widest text-white/40">Simpcity</TableHead>
                <TableHead className="text-[10px] font-black uppercase tracking-widest text-white/40">Notes Privées</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {profiles.map((profile) => {
                const perfect = isProfilePerfect(profile);
                const country1 = getCountryByCode(profile.countryCode || "");
                const country2 = getCountryByCode(profile.secondaryCountryCode || "");
                
                return (
                  <TableRow key={profile.id} className="border-white/5 hover:bg-white/5 group transition-colors">
                    <TableCell>
                      <div className="relative h-10 w-10 rounded overflow-hidden border border-white/10">
                        <Image src={profile.imageUrl} alt="" fill className="object-cover" />
                        {perfect && <Diamond className="absolute top-0.5 right-0.5 h-2 w-2 text-primary fill-primary" />}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Input 
                        defaultValue={profile.name} 
                        onBlur={(e) => handleUpdate(profile.id, 'name', e.target.value)}
                        className="bg-transparent border-none focus-visible:ring-1 focus-visible:ring-primary/30 h-8 text-sm font-bold"
                      />
                    </TableCell>
                    <TableCell>
                      <Input 
                        defaultValue={profile.otherPseudos} 
                        onBlur={(e) => handleUpdate(profile.id, 'otherPseudos', e.target.value)}
                        placeholder="N/A"
                        className="bg-transparent border-none focus-visible:ring-1 focus-visible:ring-primary/30 h-8 text-sm text-white/60"
                      />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="w-6 flex justify-center">
                          {country1 ? <img src={`https://flagcdn.com/w20/${country1.code.toLowerCase()}.png`} alt="" className="h-3 w-auto" /> : <Globe className="h-4 w-4 opacity-20" />}
                        </div>
                        <select 
                          defaultValue={profile.countryCode || ""}
                          onChange={(e) => handleUpdate(profile.id, 'countryCode', e.target.value)}
                          className="bg-transparent border-none focus:ring-1 focus:ring-primary/30 h-8 text-xs text-white/60 w-full outline-none cursor-pointer"
                        >
                          <option value="" className="bg-background">Choisir...</option>
                          {COUNTRIES.map(c => (
                            <option key={c.code} value={c.code} className="bg-background">{c.name}</option>
                          ))}
                        </select>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="w-6 flex justify-center">
                          {country2 ? <img src={`https://flagcdn.com/w20/${country2.code.toLowerCase()}.png`} alt="" className="h-3 w-auto" /> : <Globe className="h-4 w-4 opacity-20" />}
                        </div>
                        <select 
                          defaultValue={profile.secondaryCountryCode || ""}
                          onChange={(e) => handleUpdate(profile.id, 'secondaryCountryCode', e.target.value)}
                          className="bg-transparent border-none focus:ring-1 focus:ring-primary/30 h-8 text-xs text-white/40 w-full outline-none cursor-pointer"
                        >
                          <option value="" className="bg-background">Aucune</option>
                          {COUNTRIES.map(c => (
                            <option key={c.code} value={c.code} className="bg-background">{c.name}</option>
                          ))}
                        </select>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Input 
                        defaultValue={profile.instagram} 
                        onBlur={(e) => handleUpdate(profile.id, 'instagram', e.target.value)}
                        placeholder="Handle..."
                        className="bg-transparent border-none focus-visible:ring-1 focus-visible:ring-primary/30 h-8 text-sm text-white/60"
                      />
                    </TableCell>
                    <TableCell>
                      <Input 
                        defaultValue={profile.simpcity} 
                        onBlur={(e) => handleUpdate(profile.id, 'simpcity', e.target.value)}
                        placeholder="URL..."
                        className="bg-transparent border-none focus-visible:ring-1 focus-visible:ring-primary/30 h-8 text-sm text-white/60"
                      />
                    </TableCell>
                    <TableCell>
                      <Input 
                        defaultValue={profile.privateNotes} 
                        onBlur={(e) => handleUpdate(profile.id, 'privateNotes', e.target.value)}
                        placeholder="..."
                        className="bg-transparent border-none focus-visible:ring-1 focus-visible:ring-primary/30 h-8 text-sm italic text-primary/40 focus:text-primary/80"
                      />
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
