"use client";

import { Minus, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";

type ProductQuantitySelectorProps = {
  value: number;
  max: number;
  onChange: (value: number) => void;
};

export function ProductQuantitySelector({ value, max, onChange }: ProductQuantitySelectorProps) {
  const atMin = value <= 1;
  const atMax = value >= max;

  return (
    <div className="inline-flex h-11 items-center rounded-xl border border-zinc-200 bg-white">
      <Button type="button" variant="ghost" className="h-11 w-10 rounded-r-none" disabled={atMin} onClick={() => onChange(Math.max(1, value - 1))}>
        <Minus className="h-4 w-4" />
      </Button>
      <div className="grid h-11 min-w-12 place-items-center border-x border-zinc-200 px-2 text-sm font-semibold text-zinc-900">{value}</div>
      <Button type="button" variant="ghost" className="h-11 w-10 rounded-l-none" disabled={atMax} onClick={() => onChange(Math.min(max, value + 1))}>
        <Plus className="h-4 w-4" />
      </Button>
    </div>
  );
}
