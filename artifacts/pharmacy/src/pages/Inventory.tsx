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
  const [search, setSearch] = useState("");
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  
  const queryClient = useQueryClient();

  const { data: products, isLoading } = useListProducts({
    query: { search: search || undefined, lowStock: lowStockOnly || undefined }
  });

  const createMutation = useCreateProduct({
    query: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['/api/products'] });
        queryClient.invalidateQueries({ queryKey: ['/api/dashboard/stats'] });
        handleCloseModal();
      }
    }
  });

  const updateMutation = useUpdateProduct({
    query: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['/api/products'] });
        queryClient.invalidateQueries({ queryKey: ['/api/dashboard/stats'] });
        handleCloseModal();
      }
    }
  });

  const deleteMutation = useDeleteProduct({
    query: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['/api/products'] });
        queryClient.invalidateQueries({ queryKey: ['/api/dashboard/stats'] });
      }
    }
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm<ProductFormData>({
    resolver: zodResolver(productSchema)
  });

  const handleOpenModal = (product?: Product) => {
    if (product) {
      setEditingProduct(product);
      reset({
        ...product,
        expiryDate: product.expiryDate.split('T')[0] // format for date input
      });
    } else {
      setEditingProduct(null);
      reset({
        name: "", sku: "", category: "", batchNo: "", manufacturer: "", price: 0, stockLevel: 0, expiryDate: ""
      });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingProduct(null);
    reset();
  };

  const onSubmit = (data: ProductFormData) => {
    if (editingProduct) {
      updateMutation.mutate({ id: editingProduct.id, data });
    } else {
      createMutation.mutate({ data });
    }
  };

  const handleDelete = (id: number) => {
    if (window.confirm("Are you sure you want to delete this medicine? This action cannot be undone.")) {
      deleteMutation.mutate({ id });
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Inventory</h1>
          <p className="text-slate-500 mt-1">Manage medicines, stock levels, and batches.</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="bg-primary hover:bg-primary/90 text-white px-6 py-3 rounded-xl font-semibold shadow-lg shadow-primary/25 transition-all hover:shadow-xl hover:-translate-y-0.5 flex items-center justify-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Add Medicine
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row gap-4 bg-slate-50/50">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input 
              type="text"
              placeholder="Search by name or SKU..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all bg-white"
            />
          </div>
          <button 
            onClick={() => setLowStockOnly(!lowStockOnly)}
            className={cn(
              "px-4 py-2.5 rounded-xl border font-medium flex items-center justify-center gap-2 transition-all",
              lowStockOnly 
                ? "bg-rose-50 border-rose-200 text-rose-700" 
                : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
            )}
          >
            <Filter className="w-4 h-4" />
            Low Stock Only
          </button>
        </div>

        <div className="overflow-x-auto">
          {isLoading ? (
            <div className="p-12 text-center text-slate-500">Loading inventory...</div>
          ) : products?.length === 0 ? (
            <div className="p-16 text-center">
              <AlertCircle className="w-12 h-12 mx-auto mb-3 text-slate-300" />
              <p className="text-lg font-semibold text-slate-900">No medicines found</p>
              <p className="text-slate-500 mt-1">Try adjusting your search filters.</p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white border-b border-slate-100 text-xs uppercase tracking-wider text-slate-500">
                  <th className="p-4 font-semibold">Medicine / SKU</th>
                  <th className="p-4 font-semibold">Batch / Exp</th>
                  <th className="p-4 font-semibold">Category</th>
                  <th className="p-4 font-semibold text-right">Price</th>
                  <th className="p-4 font-semibold text-center">Stock</th>
                  <th className="p-4 font-semibold text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {products?.map((product) => (
                  <tr key={product.id} className="hover:bg-slate-50 transition-colors group">
                    <td className="p-4">
                      <p className="font-bold text-slate-900">{product.name}</p>
                      <p className="text-xs text-slate-500 uppercase">{product.sku}</p>
                    </td>
                    <td className="p-4">
                      <p className="text-sm text-slate-700 font-medium">{product.batchNo}</p>
                      <p className="text-xs text-slate-500">Exp: {new Date(product.expiryDate).toLocaleDateString()}</p>
                    </td>
                    <td className="p-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700">
                        {product.category}
                      </span>
                    </td>
                    <td className="p-4 text-right font-semibold text-slate-900">
                      {formatCurrency(product.price)}
                    </td>
                    <td className="p-4 text-center">
                      <span className={cn(
                        "inline-flex items-center justify-center px-3 py-1 rounded-full text-sm font-bold",
                        product.stockLevel < 10 
                          ? "bg-rose-100 text-rose-700 ring-1 ring-rose-200" 
                          : "bg-emerald-100 text-emerald-700"
                      )}>
                        {product.stockLevel}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      <div className="flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => handleOpenModal(product)}
                          className="p-2 text-slate-400 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors"
                          title="Edit"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDelete(product.id)}
                          className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                          title="Delete"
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

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl my-8 relative flex flex-col max-h-full">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between shrink-0">
              <h2 className="text-2xl font-bold text-slate-900">
                {editingProduct ? 'Edit Medicine' : 'Add New Medicine'}
              </h2>
              <button 
                onClick={handleCloseModal}
                className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto">
              <form id="productForm" onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Medicine Name</label>
                  <input {...register("name")} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary" />
                  {errors.name && <p className="text-xs text-rose-500">{errors.name.message}</p>}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">SKU</label>
                  <input {...register("sku")} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary uppercase" />
                  {errors.sku && <p className="text-xs text-rose-500">{errors.sku.message}</p>}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Category</label>
                  <input {...register("category")} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary" />
                  {errors.category && <p className="text-xs text-rose-500">{errors.category.message}</p>}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Manufacturer</label>
                  <input {...register("manufacturer")} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary" />
                  {errors.manufacturer && <p className="text-xs text-rose-500">{errors.manufacturer.message}</p>}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Batch Number</label>
                  <input {...register("batchNo")} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary uppercase" />
                  {errors.batchNo && <p className="text-xs text-rose-500">{errors.batchNo.message}</p>}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Expiry Date</label>
                  <input type="date" {...register("expiryDate")} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary" />
                  {errors.expiryDate && <p className="text-xs text-rose-500">{errors.expiryDate.message}</p>}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Price ($)</label>
                  <input type="number" step="0.01" {...register("price")} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary" />
                  {errors.price && <p className="text-xs text-rose-500">{errors.price.message}</p>}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-700">Stock Level</label>
                  <input type="number" {...register("stockLevel")} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary" />
                  {errors.stockLevel && <p className="text-xs text-rose-500">{errors.stockLevel.message}</p>}
                </div>
              </form>
            </div>

            <div className="p-6 border-t border-slate-100 flex justify-end gap-3 bg-slate-50 shrink-0 rounded-b-2xl">
              <button 
                type="button"
                onClick={handleCloseModal}
                className="px-6 py-2.5 rounded-xl font-semibold text-slate-600 hover:bg-slate-200 transition-colors"
              >
                Cancel
              </button>
              <button 
                type="submit"
                form="productForm"
                disabled={createMutation.isPending || updateMutation.isPending}
                className="px-6 py-2.5 rounded-xl font-semibold bg-primary text-white hover:bg-primary/90 shadow-md shadow-primary/20 transition-all disabled:opacity-50"
              >
                {createMutation.isPending || updateMutation.isPending ? 'Saving...' : 'Save Medicine'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
