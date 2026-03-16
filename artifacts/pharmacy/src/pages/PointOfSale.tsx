import { useState, useMemo } from "react";
import { useListProducts, useCreateSale } from "@workspace/api-client-react";
import type { Product } from "@workspace/api-client-react";
import { formatCurrency, cn } from "@/lib/utils";
import { useQueryClient } from "@tanstack/react-query";
import { Search, Plus, Minus, Trash2, ShoppingCart, User, Stethoscope } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface CartItemData {
  product: Product;
  quantity: number;
}

export default function PointOfSale() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<CartItemData[]>([]);
  const [patientName, setPatientName] = useState("");
  const [doctorName, setDoctorName] = useState("");

  const { data: products = [], isLoading } = useListProducts({
    search: search || undefined
  });

  const createSaleMutation = useCreateSale({
    mutation: {
      onSuccess: () => {
        toast({
          title: "Sale Completed successfully",
          description: "Transaction has been recorded and stock deducted.",
        });
        setCart([]);
        setPatientName("");
        setDoctorName("");
        queryClient.invalidateQueries({ queryKey: ["/api/products"] });
        queryClient.invalidateQueries({ queryKey: ["/api/sales"] });
        queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      },
      onError: (error) => {
        toast({
          variant: "destructive",
          title: "Checkout failed",
          description: error.error || "An unexpected error occurred.",
        });
      }
    }
  });

  const addToCart = (product: Product) => {
    if (product.stockLevel <= 0) {
      toast({ variant: "destructive", title: "Out of Stock", description: `${product.name} is completely out of stock.` });
      return;
    }

    setCart(prev => {
      const existing = prev.find(i => i.product.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stockLevel) {
          toast({ variant: "destructive", title: "Max Stock Reached", description: `Only ${product.stockLevel} units available.` });
          return prev;
        }
        return prev.map(i => i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const updateQuantity = (productId: number, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.product.id === productId) {
        const newQ = item.quantity + delta;
        if (newQ <= 0) return item; // Handled by delete button instead
        if (newQ > item.product.stockLevel) return item;
        return { ...item, quantity: newQ };
      }
      return item;
    }));
  };

  const removeFromCart = (productId: number) => {
    setCart(prev => prev.filter(i => i.product.id !== productId));
  };

  const totals = useMemo(() => {
    const subtotal = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
    const tax = subtotal * 0.05; // 5% flat tax
    const total = subtotal + tax;
    return { subtotal, tax, total };
  }, [cart]);

  const handleCheckout = () => {
    if (cart.length === 0) return;
    createSaleMutation.mutate({
      data: {
        items: cart.map(i => ({ productId: i.product.id, quantity: i.quantity })),
        patientName: patientName || null,
        doctorName: doctorName || null
      }
    });
  };

  return (
    <div className="h-[calc(100vh-6rem)] flex flex-col lg:flex-row gap-6">
      {/* Left Panel: Products */}
      <div className="flex-1 flex flex-col bg-card rounded-2xl shadow-sm border border-slate-200/60 overflow-hidden min-h-0">
        <div className="p-4 border-b border-slate-200 bg-slate-50/50">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search medicines to add..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-slate-200 focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 bg-white transition-all text-lg"
            />
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto custom-scrollbar p-4">
          {isLoading ? (
            <div className="grid grid-cols-2 gap-4">
              {[1, 2, 3, 4].map(i => <div key={i} className="h-24 bg-slate-100 animate-pulse rounded-xl" />)}
            </div>
          ) : (
            <div className="grid xl:grid-cols-2 gap-3">
              {products.map(product => (
                <button
                  key={product.id}
                  onClick={() => addToCart(product)}
                  disabled={product.stockLevel === 0}
                  className={cn(
                    "flex flex-col text-left p-4 rounded-xl border-2 transition-all active:scale-95 group",
                    product.stockLevel === 0 
                      ? "border-slate-100 bg-slate-50 opacity-60 cursor-not-allowed" 
                      : "border-slate-100 hover:border-primary bg-white hover:shadow-md"
                  )}
                >
                  <div className="flex justify-between items-start w-full">
                    <div>
                      <h3 className="font-bold text-slate-900 group-hover:text-primary transition-colors">{product.name}</h3>
                      <p className="text-xs text-slate-500">{product.sku} • {product.category}</p>
                    </div>
                    <span className="font-extrabold text-slate-900">{formatCurrency(product.price)}</span>
                  </div>
                  <div className="mt-3 flex items-center justify-between w-full">
                    <span className={cn(
                      "text-xs font-semibold px-2 py-1 rounded-md",
                      product.stockLevel === 0 ? "bg-rose-100 text-rose-700" :
                      product.stockLevel < 10 ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700"
                    )}>
                      {product.stockLevel} in stock
                    </span>
                    <Plus className="w-5 h-5 text-slate-300 group-hover:text-primary transition-colors" />
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Right Panel: Cart */}
      <div className="w-full lg:w-[400px] xl:w-[450px] flex flex-col bg-card rounded-2xl shadow-sm border border-slate-200/60 overflow-hidden flex-shrink-0">
        <div className="p-4 border-b border-slate-200 bg-slate-900 text-white flex justify-between items-center">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <ShoppingCart className="w-5 h-5" /> Current Sale
          </h2>
          <span className="bg-white/20 text-white text-xs px-2 py-1 rounded-full font-semibold">
            {cart.length} items
          </span>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-2 bg-slate-50/50">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-400">
              <ShoppingCart className="w-12 h-12 mb-3 opacity-20" />
              <p>Cart is empty</p>
            </div>
          ) : (
            cart.map(item => (
              <div key={item.product.id} className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm flex items-center gap-3">
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-slate-900 truncate">{item.product.name}</h4>
                  <div className="text-slate-500 text-sm">{formatCurrency(item.product.price)} each</div>
                </div>
                
                <div className="flex items-center gap-2 bg-slate-50 rounded-lg p-1 border border-slate-200">
                  <button onClick={() => updateQuantity(item.product.id, -1)} className="p-1 hover:bg-white rounded shadow-sm text-slate-600">
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-6 text-center font-bold text-sm">{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.product.id, 1)} className="p-1 hover:bg-white rounded shadow-sm text-slate-600">
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <div className="text-right w-20 font-bold text-slate-900">
                  {formatCurrency(item.product.price * item.quantity)}
                </div>

                <button onClick={() => removeFromCart(item.product.id)} className="p-2 text-rose-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors ml-1">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Prescription Info & Totals */}
        <div className="p-5 border-t border-slate-200 bg-white">
          <div className="space-y-3 mb-6">
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                type="text" 
                placeholder="Patient Name (Optional)" 
                value={patientName}
                onChange={e => setPatientName(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>
            <div className="relative">
              <Stethoscope className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                type="text" 
                placeholder="Doctor Name (Optional)" 
                value={doctorName}
                onChange={e => setDoctorName(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>
          </div>

          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-slate-500">
              <span>Subtotal</span>
              <span className="font-medium text-slate-900">{formatCurrency(totals.subtotal)}</span>
            </div>
            <div className="flex justify-between text-slate-500">
              <span>Tax (5%)</span>
              <span className="font-medium text-slate-900">{formatCurrency(totals.tax)}</span>
            </div>
            <div className="flex justify-between pt-3 mt-3 border-t border-slate-200 items-center">
              <span className="font-bold text-slate-900">Total</span>
              <span className="text-2xl font-extrabold text-primary">{formatCurrency(totals.total)}</span>
            </div>
          </div>

          <button
            onClick={handleCheckout}
            disabled={cart.length === 0 || createSaleMutation.isPending}
            className="w-full mt-6 bg-gradient-to-r from-primary to-blue-700 hover:from-primary hover:to-primary text-white py-4 rounded-xl font-bold text-lg shadow-lg shadow-primary/30 hover:shadow-xl hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:transform-none disabled:shadow-none"
          >
            {createSaleMutation.isPending ? "Processing..." : "Complete Checkout"}
          </button>
        </div>
      </div>
    </div>
  );
}
