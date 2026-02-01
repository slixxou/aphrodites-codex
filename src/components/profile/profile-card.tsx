"use client";

import Image from "next/image";
import { Star, Pencil, Trash2 } from "lucide-react";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Profile } from "@/lib/types";
import { formatAttribute } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useSound } from "@/hooks/use-sound";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreVertical } from "lucide-react";

type ProfileCardProps = {
  profile: Profile;
  onTogglePotential: (id: string, currentPotential: boolean) => void;
  onEdit: (profile: Profile) => void;
  onDelete: (profile: Profile) => void;
};

export default function ProfileCard({
  profile,
  onTogglePotential,
  onEdit,
  onDelete,
}: ProfileCardProps) {
  const playClickSound = useSound();

  return (
    <Card
      className={cn(
        "overflow-hidden transition-all duration-300 ease-in-out break-inside-avoid",
        profile.potential
          ? "ring-2 ring-yellow-400 shadow-lg shadow-yellow-400/20"
          : "hover:shadow-xl hover:shadow-primary/10 hover:-translate-y-1"
      )}
    >
      <CardHeader className="p-0 relative">
        <Image
          src={profile.imageUrl}
          alt={profile.name}
          width={400}
          height={600}
          className="object-cover w-full h-auto"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
          data-ai-hint={profile.imageHint || "woman portrait"}
        />
        <div className="absolute top-2 right-2 flex gap-2">
            <Button
                variant="ghost"
                size="icon"
                className="bg-black/30 hover:bg-black/50 text-white rounded-full h-9 w-9"
                onClick={() => {
                    playClickSound();
                    onTogglePotential(profile.id, profile.potential);
                }}
                >
                <Star
                    className={cn(
                    "h-5 w-5 transition-colors",
                    profile.potential
                        ? "text-yellow-400 fill-yellow-400"
                        : "text-white/80"
                    )}
                />
            </Button>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="bg-black/30 hover:bg-black/50 text-white rounded-full h-9 w-9">
                        <MoreVertical className="h-5 w-5" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => onEdit(profile)}>
                        <Pencil className="mr-2 h-4 w-4" />
                        <span>Edit</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => onDelete(profile)} className="text-destructive focus:text-destructive">
                        <Trash2 className="mr-2 h-4 w-4" />
                        <span>Delete</span>
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
      </CardHeader>
      <CardContent className="p-4">
        <CardTitle className="font-headline text-2xl">{profile.name}</CardTitle>
        {profile.bio && (
          <p className="pt-2 text-foreground/90 whitespace-pre-wrap">{profile.bio}</p>
        )}
      </CardContent>
      {profile.attributes.length > 0 && (
        <CardFooter className="p-4 pt-0 flex flex-wrap gap-2">
          {profile.attributes.map((attr) => (
            <Badge key={attr} variant="secondary" className="font-normal">
              {formatAttribute(attr)}
            </Badge>
          ))}
        </CardFooter>
      )}
    </Card>
  );
}
