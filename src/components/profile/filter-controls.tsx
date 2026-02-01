"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import type { Attribute } from "@/lib/types";
import { ATTRIBUTE_CATEGORIES, formatAttribute } from "@/lib/types";

type FilterControlsProps = {
  activeFilters: Set<Attribute>;
  onFilterChange: (attribute: Attribute, checked: boolean) => void;
};

export default function FilterControls({
  activeFilters,
  onFilterChange,
}: FilterControlsProps) {
  return (
    <div className="pt-4">
      <Accordion type="multiple" className="w-full" defaultValue={Object.keys(ATTRIBUTE_CATEGORIES)}>
        {Object.entries(ATTRIBUTE_CATEGORIES).map(([category, attributes]) => (
          <AccordionItem value={category} key={category}>
            <AccordionTrigger className="font-headline text-lg">
              {formatAttribute(category)}
            </AccordionTrigger>
            <AccordionContent>
              <div className="flex flex-col gap-3 pt-2 pl-2">
                {(attributes as readonly Attribute[]).map((attr) => (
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
              </div>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
