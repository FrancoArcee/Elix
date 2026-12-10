"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import AdminHeader from "@/components/admin/AdminHeader";
import AdminHeading from "@/components/admin/AdminHeading";
import AdminCategoryCard from "@/components/admin/AdminCategoryCard";
import { useAdminStore } from "@/context/adminStore";

const moveButtonClass =
  "flex size-7 items-center justify-center border border-ink/10 text-ink transition-colors hover:bg-ink hover:text-background disabled:cursor-not-allowed disabled:opacity-20 disabled:hover:bg-transparent disabled:hover:text-ink";

export default function AdminCategoriesPage() {
  const router = useRouter();
  const categories = useAdminStore((state) => state.categories);
  const isUnauthorized = useAdminStore((state) => state.isUnauthorized);
  const fetchCategories = useAdminStore((state) => state.fetchCategories);
  const moveCategory = useAdminStore((state) => state.moveCategory);

  const handleMove = async (id: string, direction: "up" | "down") => {
    try {
      await moveCategory(id, direction);
    } catch {
      toast.error("No se pudo reordenar la categoría");
    }
  };

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  useEffect(() => {
    if (isUnauthorized) {
      router.replace("/admin/unauthorized");
    }
  }, [isUnauthorized, router]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const success = params.get("success");
    if (success) {
      const messages: Record<string, string> = {
        created: "Categoría creada",
        updated: "Categoría actualizada",
        deleted: "Categoría eliminada",
      };
      if (messages[success]) toast.success(messages[success]);
      window.history.replaceState({}, "", window.location.pathname);
    }
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <AdminHeader title="Categorías" backHref="/admin" />
      <main className="flex-1 px-6 py-8 md:px-10 md:py-10">
        <div className="mx-auto w-full max-w-[672px]">
          <AdminHeading
            title="Categorías"
            actionLabel="+ Agregar"
            actionHref="/admin/categories/new"
          />
          <div className="grid grid-cols-1 gap-4 pt-6 sm:grid-cols-2">
            {categories.map((category, index) => (
              <div key={category.id}>
                <AdminCategoryCard
                  name={category.name}
                  image={category.image}
                  href={`/admin/categories/${category.id}`}
                />
                <div className="flex justify-end gap-1 pt-2">
                  <button
                    type="button"
                    onClick={() => handleMove(category.id, "up")}
                    disabled={index === 0}
                    aria-label={`Mover ${category.name} antes`}
                    className={moveButtonClass}
                  >
                    <svg className="size-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 15l7-7 7 7" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMove(category.id, "down")}
                    disabled={index === categories.length - 1}
                    aria-label={`Mover ${category.name} después`}
                    className={moveButtonClass}
                  >
                    <svg className="size-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
