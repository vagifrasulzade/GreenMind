"use client";

import { useMemo, useState } from "react";
import { usePathname } from "next/navigation";

import { Sheet, SheetContent } from "@/components/ui/sheet";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminTopbar } from "@/components/admin/AdminTopbar";

type AdminShellProps = {
  children: React.ReactNode;
  locale: string;
};

const titleMap: Record<string, string> = {
  dashboard: "overview",
  products: "products",
  admin: "overview",
  orders: "orders",
  users: "customers",
  customers: "customers",
  inventory: "inventory",
  contact: "contact",
  blog: "blog",
  categories: "categories",
  reviews: "reviews",
  settings: "settings",
  analytics: "analytics",
};

function resolveTitleKey(pathname: string): string {
  if (pathname.includes("/admin/orders/")) return "orderDetail";
  if (pathname.includes("/admin/products/create")) return "createProduct";
  if (pathname.includes("/admin/blog/create")) return "createBlogPost";
  if (pathname.includes("/admin/blog/") && pathname.includes("/edit")) return "editBlogPost";

  const segments = pathname.split("/").filter(Boolean);
  const last = segments[segments.length - 1];
  return titleMap[last] ?? "overview";
}

export function AdminShell({ children, locale }: AdminShellProps) {
  const pathname = usePathname();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const topbarTitleKey = useMemo(() => resolveTitleKey(pathname), [pathname]);

  if (pathname.includes("/admin/login")) {
    return <div className="admin-theme min-h-screen bg-(--gm-app-bg) p-4 md:p-8">{children}</div>;
  }

  return (
    <div className="admin-theme min-h-screen bg-(--gm-app-bg) transition-colors">
      <div style={{ maxWidth: 1700 }} className="mx-auto grid gap-6 px-4 py-4 md:grid-cols-[298px_1fr] md:px-6 md:py-6">
        <div className="hidden md:block">
          <AdminSidebar locale={locale} />
        </div>

        <div className="min-w-0">
          <AdminTopbar titleKey={topbarTitleKey} onMenuClick={() => setIsMobileOpen(true)} />
          {children}
        </div>
      </div>

      <Sheet open={isMobileOpen} onOpenChange={setIsMobileOpen}>
        <SheetContent side="left" className="w-[320px] border-r-zinc-200 bg-[#f9fbfa] p-3 dark:bg-[#15211e]">
          <AdminSidebar locale={locale} onNavigate={() => setIsMobileOpen(false)} />
        </SheetContent>
      </Sheet>
    </div>
  );
}
