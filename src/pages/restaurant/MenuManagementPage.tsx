import { useState } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMenu } from "@/hooks/queries";
import { uploadImage } from "@/api/uploadsApi";
import { Button } from "@/components/ui/Button";
import { Modal, ConfirmDialog } from "@/components/ui/Modal";
import { Input, Textarea } from "@/components/ui/FormFields";
import { Badge, EmptyState, ErrorState, SkeletonList } from "@/components/ui/Feedback";
import { toast } from "@/components/ui/Toast";
import { formatCurrency } from "@/utils/format";
import { isApiError } from "@/types/api";
import type { MenuItem, MenuCategory } from "@/types/restaurant";

const MY_RESTAURANT_ID = "r-1"; // demo restaurant account

const itemSchema = z.object({
  name: z.string().min(2, "Name is required"),
  description: z.string().min(5, "Add a short description"),
  price: z.coerce.number().positive("Price must be greater than 0"),
  preparationTimeMinutes: z.coerce.number().int().min(1, "Prep time is required"),
  vegetarian: z.boolean(),
  categoryId: z.string().min(1, "Pick a category"),
});

type ItemForm = z.infer<typeof itemSchema>;

interface ItemModalProps {
  open: boolean;
  categories: MenuCategory[];
  editing: MenuItem | null;
  onClose: () => void;
  onSave: (data: ItemForm & { imageUrl: string }) => void;
}

function ItemModal({ open, categories, editing, onClose, onSave }: ItemModalProps) {
  const [uploading, setUploading] = useState(false);
  const [imageUrl, setImageUrl] = useState(editing?.imageUrl ?? "");
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ItemForm>({
    resolver: zodResolver(itemSchema),
    values: editing
      ? {
          name: editing.name,
          description: editing.description,
          price: editing.price,
          preparationTimeMinutes: editing.preparationTimeMinutes,
          vegetarian: editing.vegetarian,
          categoryId: editing.categoryId,
        }
      : undefined,
    defaultValues: { vegetarian: false, categoryId: categories[0]?.id ?? "" },
  });

  const handleUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImage(file);
      setImageUrl(url);
      toast("Image uploaded", "success");
    } catch (e) {
      toast(isApiError(e) ? e.message : "Upload failed", "error");
    } finally {
      setUploading(false);
    }
  };

  return (
    <Modal open={open} title={editing ? "Edit menu item" : "Add menu item"} onClose={onClose}>
      <form
        onSubmit={handleSubmit((data) => onSave({ ...data, imageUrl: imageUrl || "https://picsum.photos/seed/newitem/400/300" }))}
        className="space-y-3"
        noValidate
      >
        <Input label="Name" error={errors.name?.message} {...register("name")} />
        <Textarea label="Description" rows={2} error={errors.description?.message} {...register("description")} />
        <div className="grid grid-cols-2 gap-3">
          <Input label="Price" type="number" step="0.1" error={errors.price?.message} {...register("price")} />
          <Input
            label="Prep time (min)"
            type="number"
            error={errors.preparationTimeMinutes?.message}
            {...register("preparationTimeMinutes")}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Category</label>
          <select className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" {...register("categoryId")}>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          {errors.categoryId && <p role="alert" className="text-sm text-red-600">{errors.categoryId.message}</p>}
        </div>
        <label className="flex items-center gap-2 text-sm text-gray-700">
          <input type="checkbox" className="h-4 w-4 accent-orange-600" {...register("vegetarian")} />
          🌱 Vegetarian
        </label>
        <div>
          <label className="block text-sm font-medium text-gray-700">Image</label>
          <input
            type="file"
            accept="image/*"
            className="mt-1 block w-full text-sm text-gray-500"
            onChange={(e) => handleUpload(e.target.files?.[0])}
          />
          {uploading && <p className="text-xs text-gray-400">Uploading to S3…</p>}
          {imageUrl && <img src={imageUrl} alt="Preview" className="mt-2 h-20 w-20 rounded-lg object-cover" />}
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={uploading}>{editing ? "Save changes" : "Add item"}</Button>
        </div>
      </form>
    </Modal>
  );
}

export function MenuManagementPage() {
  const { data, isLoading, isError, error, refetch } = useMenu(MY_RESTAURANT_ID);
  const [items, setItems] = useState<MenuItem[] | null>(null);
  const [categories, setCategories] = useState<MenuCategory[] | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<MenuItem | null>(null);
  const [deleting, setDeleting] = useState<MenuItem | null>(null);
  const [newCategory, setNewCategory] = useState("");

  if (isLoading) return <SkeletonList count={4} />;
  if (isError) return <ErrorState error={error} onRetry={() => refetch()} />;
  if (!data) return null;

  const menuItems = items ?? data.items;
  const menuCategories = categories ?? data.categories;

  const saveItem = (form: Parameters<ItemModalProps["onSave"]>[0]) => {
    if (editing) {
      setItems(menuItems.map((i) => (i.id === editing.id ? { ...i, ...form } : i)));
      toast("Item updated", "success");
    } else {
      setItems([
        ...menuItems,
        {
          ...form,
          id: `m-new-${Date.now()}`,
          restaurantId: MY_RESTAURANT_ID,
          available: true,
        },
      ]);
      toast("Item added", "success");
    }
    setModalOpen(false);
    setEditing(null);
  };

  const addCategory = () => {
    const name = newCategory.trim();
    if (name.length < 2) {
      toast("Category name is too short", "error");
      return;
    }
    setCategories([
      ...menuCategories,
      { id: `c-new-${Date.now()}`, name, sortOrder: menuCategories.length + 1 },
    ]);
    setNewCategory("");
    toast("Category created", "success");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold text-gray-900">Menu management</h1>
        <Button onClick={() => { setEditing(null); setModalOpen(true); }}>+ Add item</Button>
      </div>

      <div className="flex gap-2 rounded-xl border border-gray-200 bg-white p-4">
        <div className="flex-1">
          <Input
            aria-label="New category name"
            placeholder="New category name…"
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
          />
        </div>
        <Button variant="secondary" onClick={addCategory}>Add category</Button>
      </div>

      {menuCategories.map((cat) => {
        const catItems = menuItems.filter((i) => i.categoryId === cat.id);
        return (
          <section key={cat.id} className="space-y-3">
            <h2 className="font-semibold text-gray-900">{cat.name} ({catItems.length})</h2>
            {catItems.length === 0 ? (
              <EmptyState title="No items in this category" icon="📋" />
            ) : (
              catItems.map((item) => (
                <div key={item.id} className={`flex items-center gap-4 rounded-xl border border-gray-200 bg-white p-4 ${!item.available ? "opacity-60" : ""}`}>
                  <img src={item.imageUrl} alt="" className="h-16 w-16 rounded-lg object-cover" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-medium text-gray-900">{item.name}</p>
                      {item.vegetarian && <Badge color="green">🌱</Badge>}
                      {!item.available && <Badge color="red">Disabled</Badge>}
                    </div>
                    <p className="truncate text-sm text-gray-500">{item.description}</p>
                    <p className="text-sm text-gray-600">{formatCurrency(item.price)} · {item.preparationTimeMinutes} min prep</p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <Button size="sm" variant="secondary" onClick={() => { setEditing(item); setModalOpen(true); }}>
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() =>
                        setItems(menuItems.map((i) => (i.id === item.id ? { ...i, available: !i.available } : i)))
                      }
                    >
                      {item.available ? "Disable" : "Enable"}
                    </Button>
                    <Button size="sm" variant="danger" onClick={() => setDeleting(item)}>
                      Delete
                    </Button>
                  </div>
                </div>
              ))
            )}
          </section>
        );
      })}

      {modalOpen && (
        <ItemModal
          open={modalOpen}
          categories={menuCategories}
          editing={editing}
          onClose={() => { setModalOpen(false); setEditing(null); }}
          onSave={saveItem}
        />
      )}
      <ConfirmDialog
        open={!!deleting}
        title="Delete menu item?"
        message={`"${deleting?.name}" will be permanently removed from the menu.`}
        confirmLabel="Delete"
        destructive
        onConfirm={() => {
          setItems(menuItems.filter((i) => i.id !== deleting?.id));
          setDeleting(null);
          toast("Item deleted", "info");
        }}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}

