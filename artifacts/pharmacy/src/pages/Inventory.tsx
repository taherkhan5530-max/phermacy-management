import { useState } from "react";
import { 
  useListProducts, 
  useCreateProduct, 
  useUpdateProduct, 
  useDeleteProduct 
} from "@workspace/api-client-react";
import type { Product } from "@workspace/api-client-react";
import { formatCurrency, cn } from "@/lib/utils";
import { useQueryClient } from "@tanstack/react-query";
import { 
  Plus, 
  Search, 
  Pencil, 
  Trash2, 
  AlertCircle,
  X,
  Filter
} from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

const productSchema = z.object({
  name: z.string().min(1, "Name is required"),
  sku: z.string().min(1, "SKU is required"),
  category: z.string().min(1, "Category is required"),
  batchNo: z.string().min(1, "Batch number is required"),
  manufacturer: z.string().min(1, "Manufacturer is required"),
  price: z.coerce.number().min(0.01, "Price must be greater than 0"),
  stockLevel: z.coerce.number().min(0, "Stock cannot be negative"),
  expiryDate: z.string().min(1, "Expiry date is required"),
});

type ProductFormData = z.infer<typeof productSchema>;

export default function Inventory() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [showLowStockOnly, setShowLowStockOnly] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const { data: products = [], isLoading } = useListProducts({
    search: search || undefined,
    lowStock: showLowStockOnly ? true : undefined
  });

  const createMutation = useCreateProduct({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/products"] });
        queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
        closeModal();
      }
    }
  });

  const updateMutation = useUpdateProduct({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/products"] });
        queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
        closeModal();
      }
    }
  });

  const deleteMutation = useDeleteProduct({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/products"] });
        queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      }
    }
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
  });

  const openAddModal = () => {
    setEditingProduct(null);
    reset({
      name: "", sku: "", category: "", batchNo: "", manufacturer: "", price: 0, stockLevel: 0, expiryDate: ""
    });
    setIsModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    // Format date for input type="date" (YYYY-MM-DD)
    const formattedDate = product.expiryDate ? new Date(product.expiryDate).toISOString().split('T')[0] : "";
    reset({
      ...product,
      expiryDate: formattedDate
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingProduct(null);
  };

  const onSubmit = (data: ProductFormData) => {
    if (editingProduct) {
      updateMutation.mutate({ id: editingProduct.id, data });
    } else {
      createMutation.mutate({ data });
    }
  };

  const handleDelete = (id: number) => {
    if (window.confirm("Are you sure you want to delete this medicine? This cannot be undone.")) {
      deleteMutation.mutate({ id });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Inventory</h1>
          <p className="text-muted-foreground mt-1">Manage medicines, stock levels, and batches.</p>
        </div>
        <button
          onClick={openAddModal}
          className="bg-primary hover:bg-primary/90 text-primary-foreground px-5 py-2.5 rounded-xl font-semibold flex items-center gap-2 shadow-lg shadow-primary/25 hover:shadow-xl hover:-translate-y-0.5 transition-all"
        >
          <Plus className="w-5 h-5" />
          Add Medicine
        </button>
      </div>

      <div className="bg-card rounded-2xl shadow-sm border border-slate-200/60 overflow-hidden flex flex-col">
        {/* Toolbar */}
        <div className="p-4 border-b border-slate-200/60 bg-slate-50/50 flex flex-col sm:flex-row gap-4 justify-between">
          <div className="relative w-full sm:max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search by name or SKU..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 bg-white transition-all"
            />
          </div>
          <button
            onClick={() => setShowLowStockOnly(!showLowStockOnly)}
            className={cn(
              "flex items-center gap-2 px-4 py-2.5 rounded-xl border font-medium transition-all whitespace-nowrap",
              showLowStockOnly 
                ? "bg-rose-50 border-rose-200 text-rose-700 shadow-sm" 
                : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
            )}
          >
            <Filter className="w-4 h-4" />
            Low Stock Only
          </button>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          {isLoading ? (
            <div className="p-8 text-center text-slate-500 animate-pulse">Loading inventory...</div>
          ) : products.length === 0 ? (
            <div className="p-12 text-center text-slate-500">
              <AlertCircle className="w-12 h-12 mx-auto mb-3 text-slate-300" />
              <p className="text-lg font-medium text-slate-900">No medicines found</p>
              <p>Try adjusting your search or filters.</p>
            </div>
          ) : (
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-slate-500 uppercase bg-slate-50/80 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-4 font-semibold tracking-wider">Medicine / SKU</th>
                  <th className="px-6 py-4 font-semibold tracking-wider">Batch / Exp</th>
                  <th className="px-6 py-4 font-semibold tracking-wider">Category</th>
                  <th className="px-6 py-4 font-semibold tracking-wider text-right">Price</th>
                  <th className="px-6 py-4 font-semibold tracking-wider text-right">Stock</th>
                  <th className="px-6 py-4 font-semibold tracking-wider text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {products.map((product) => (
                  <tr key={product.id} className="hover:bg-blue-50/30 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-900">{product.name}</div>
                      <div className="text-xs text-slate-500 mt-0.5">{product.sku}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-slate-700">{product.batchNo}</div>
                      <div className="text-xs text-slate-500 mt-0.5">Exp: {new Date(product.expiryDate).toLocaleDateString()}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex px-2.5 py-1 rounded-md text-xs font-medium bg-slate-100 text-slate-700">
                        {product.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right font-medium text-slate-900">
                      {formatCurrency(product.price)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className={cn(
                        "inline-flex px-3 py-1 rounded-full text-xs font-bold",
                        product.stockLevel < 10 
                          ? "bg-rose-100 text-rose-700 ring-1 ring-inset ring-rose-200" 
                          : "bg-emerald-100 text-emerald-700"
                      )}>
                        {product.stockLevel}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => openEditModal(product)}
                          className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                          title="Edit"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDelete(product.id)}
                          className="p-2 text-rose-600 hover:bg-rose-100 rounded-lg transition-colors"
                          title="Delete"
                          disabled={deleteMutation.isPending}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div 
            className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200"
            onClick={e => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b flex justify-between items-center bg-slate-50">
              <h2 className="text-xl font-bold text-slate-900">
                {editingProduct ? "Edit Medicine" : "Add New Medicine"}
              </h2>
              <button onClick={closeModal} className="p-2 text-slate-400 hover:bg-slate-200 rounded-full transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit(onSubmit)} className="p-6 overflow-y-auto custom-scrollbar flex-1 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Medicine Name</label>
                  <input {...register("name")} className={cn("w-full px-4 py-2.5 rounded-xl border focus:outline-none focus:ring-2 transition-all", errors.name ? "border-rose-500 focus:ring-rose-200" : "border-slate-300 focus:border-primary focus:ring-primary/20")} placeholder="e.g. Amoxicillin 500mg" />
                  {errors.name && <p className="text-xs text-rose-500">{errors.name.message}</p>}
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">SKU</label>
                  <input {...register("sku")} className={cn("w-full px-4 py-2.5 rounded-xl border focus:outline-none focus:ring-2 transition-all", errors.sku ? "border-rose-500 focus:ring-rose-200" : "border-slate-300 focus:border-primary focus:ring-primary/20")} placeholder="e.g. AMX-500" />
                  {errors.sku && <p className="text-xs text-rose-500">{errors.sku.message}</p>}
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Category</label>
                  <input {...register("category")} className={cn("w-full px-4 py-2.5 rounded-xl border focus:outline-none focus:ring-2 transition-all", errors.category ? "border-rose-500 focus:ring-rose-200" : "border-slate-300 focus:border-primary focus:ring-primary/20")} placeholder="e.g. Antibiotics" />
                  {errors.category && <p className="text-xs text-rose-500">{errors.category.message}</p>}
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Manufacturer</label>
                  <input {...register("manufacturer")} className={cn("w-full px-4 py-2.5 rounded-xl border focus:outline-none focus:ring-2 transition-all", errors.manufacturer ? "border-rose-500 focus:ring-rose-200" : "border-slate-300 focus:border-primary focus:ring-primary/20")} placeholder="e.g. Pfizer" />
                  {errors.manufacturer && <p className="text-xs text-rose-500">{errors.manufacturer.message}</p>}
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Batch Number</label>
                  <input {...register("batchNo")} className={cn("w-full px-4 py-2.5 rounded-xl border focus:outline-none focus:ring-2 transition-all", errors.batchNo ? "border-rose-500 focus:ring-rose-200" : "border-slate-300 focus:border-primary focus:ring-primary/20")} placeholder="e.g. B2023-01" />
                  {errors.batchNo && <p className="text-xs text-rose-500">{errors.batchNo.message}</p>}
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Expiry Date</label>
                  <input type="date" {...register("expiryDate")} className={cn("w-full px-4 py-2.5 rounded-xl border focus:outline-none focus:ring-2 transition-all", errors.expiryDate ? "border-rose-500 focus:ring-rose-200" : "border-slate-300 focus:border-primary focus:ring-primary/20")} />
                  {errors.expiryDate && <p className="text-xs text-rose-500">{errors.expiryDate.message}</p>}
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Price ($)</label>
                  <input type="number" step="0.01" {...register("price")} className={cn("w-full px-4 py-2.5 rounded-xl border focus:outline-none focus:ring-2 transition-all", errors.price ? "border-rose-500 focus:ring-rose-200" : "border-slate-300 focus:border-primary focus:ring-primary/20")} placeholder="0.00" />
                  {errors.price && <p className="text-xs text-rose-500">{errors.price.message}</p>}
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Initial Stock</label>
                  <input type="number" {...register("stockLevel")} className={cn("w-full px-4 py-2.5 rounded-xl border focus:outline-none focus:ring-2 transition-all", errors.stockLevel ? "border-rose-500 focus:ring-rose-200" : "border-slate-300 focus:border-primary focus:ring-primary/20")} placeholder="0" />
                  {errors.stockLevel && <p className="text-xs text-rose-500">{errors.stockLevel.message}</p>}
                </div>
              </div>

              <div className="pt-6 border-t flex justify-end gap-3">
                <button 
                  type="button" 
                  onClick={closeModal}
                  className="px-5 py-2.5 rounded-xl font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={createMutation.isPending || updateMutation.isPending}
                  className="bg-primary hover:bg-primary/90 text-white px-6 py-2.5 rounded-xl font-semibold shadow-md shadow-primary/20 hover:shadow-lg transition-all disabled:opacity-50"
                >
                  {createMutation.isPending || updateMutation.isPending ? "Saving..." : "Save Medicine"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
