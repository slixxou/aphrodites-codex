"use client";

import type { SetStateAction } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import type { Attribute } from "@/lib/types";
import { ATTRIBUTES, formatAttribute } from "@/lib/types";

type FilterControlsProps = {
  activeFilters: Set<Attribute>;
  onFilterChange: (attribute: Attribute, checked: boolean) => void;
};

export default function FilterControls({
  activeFilters,
  onFilterChange,
}: FilterControlsProps) {
  return (
    <Card className="sticky top-20">
      <CardHeader>
        <CardTitle className="font-headline text-xl">Filter by Attribute</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {ATTRIBUTES.map((attr) => (
          <div key={attr} className="flex items-center space-x-2">
            <Checkbox
              id={`filter-${attr}`}
              checked={activeFilters.has(attr)}
              onCheckedChange={(checked) =>
                onFilterChange(attr, checked as boolean)
              }
            />
            <Label
              htmlFor={`filter-${attr}`}
              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
            >
              {formatAttribute(attr)}
            </Label>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
