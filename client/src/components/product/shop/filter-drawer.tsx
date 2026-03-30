import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";

type FilterDrawerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
};

export function FilterDrawer({ open, onOpenChange, children }: FilterDrawerProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="left" className="w-[min(92vw,22rem)] border-[#d9ece5] bg-white p-0">
        <SheetHeader className="border-b border-[#e5f1ec] pb-3">
          <SheetTitle className="text-[#163c31]">Filters</SheetTitle>
          <SheetDescription>Refine products by category, size, price, and availability.</SheetDescription>
        </SheetHeader>
        <div className="p-4">{children}</div>
      </SheetContent>
    </Sheet>
  );
}
