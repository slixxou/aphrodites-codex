import Image from "next/image";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Profile } from "@/lib/types";
import { formatAttribute } from "@/lib/types";

type ProfileCardProps = {
  profile: Profile;
};

export default function ProfileCard({ profile }: ProfileCardProps) {
  return (
    <Card className="overflow-hidden transition-all duration-300 ease-in-out hover:shadow-xl hover:shadow-primary/10 hover:-translate-y-1">
      <CardHeader className="p-0">
        <div className="relative aspect-[2/3] w-full">
          <Image
            src={profile.imageUrl}
            alt={profile.name}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            data-ai-hint={profile.imageHint || "woman portrait"}
          />
        </div>
      </CardHeader>
      <CardContent className="p-4">
        <CardTitle className="font-headline text-2xl">{profile.name}</CardTitle>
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
