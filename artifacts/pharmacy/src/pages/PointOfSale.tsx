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

  const { data: products, isLoading } = useListProducts({
    query: { search: search || undefined }
  });

  const createSaleMutation = useCreateSale({
    query: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['/api/products'] });
        queryClient.invalidateQueries({ queryKey: ['/api/dashboard/stats'] });
        queryClient.invalidateQueries({ queryKey: ['/api/sales'] });
        
        toast({
          title: "Sale completed successfully",
          description: "Inventory stock has been deducted.",
        });
        
        // Reset POS state
        setCart([]);
        setPatientName("");
        setDoctorName("");
        setSearch("");
      },
      onError: (error: any) => {
        toast({
          variant: "destructive",
          title: "Checkout failed",
          description: error?.message || "There was an error processing the sale.",
        });
      }
    }
  });

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stockLevel) {
          toast({
            variant: "destructive",
            title: "Insufficient stock",
            description: `Only ${product.stockLevel} units available for ${product.name}.`
          });
          return prev;
        }
        return prev.map(item => 
          item.product.id === product.id 
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const updateQuantity = (productId: number, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.product.id === productId) {
        const newQuantity = item.quantity + delta;
        if (newQuantity > item.product.stockLevel) {
          toast({
            variant: "destructive",
            title: "Insufficient stock",
            description: `Only ${item.product.stockLevel} units available.`
          });
          return item;
        }
        return { ...item, quantity: Math.max(1, newQuantity) };
      }
      return item;
    }));
  };

  const removeFromCart = (productId: number) => {
    setCart(prev => prev.filter(item => item.product.id !== productId));
  };

  const { subtotal, tax, total } = useMemo(() => {
    const sub = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
    const taxAmt = sub * 0.05; // 5% flat tax
    return {
      subtotal: sub,
      tax: taxAmt,
      total: sub + taxAmt
    };
  }, [cart]);

  const handleCheckout = () => {
    if (cart.length === 0) return;
    
    createSaleMutation.mutate({
      data: {
        items: cart.map(item => ({
          productId: item.product.id,
          quantity: item.quantity
        })),
        patientName: patientName || undefined,
        doctorName: doctorName || undefined
      }
    });
  };

  return (
    <div className="h-full flex flex-col lg:flex-row gap-6">
      {/* Products Panel */}
      <div className="flex-1 flex flex-col bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden min-h-[500px]">
        <div className="p-4 border-b border-slate-100 bg-slate-50/50 shrink-0">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input 
              type="text"
              placeholder="Search medicines to add..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-12 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-lg bg-white shadow-sm"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 bg-slate-50/30">
          {isLoading ? (
            <div className="flex items-center justify-center h-full text-slate-500">Loading products...</div>
          ) : products?.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-slate-400">
              <ShoppingCart className="w-12 h-12 mb-3 opacity-20" />
              <p>No products found.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 xl:grid-cols-3 gap-4">
              {products?.map(product => (
                <button
                  key={product.id}
                  onClick={() => addToCart(product)}
                  disabled={product.stockLevel === 0}
                  className={cn(
                    "flex flex-col text-left p-4 rounded-xl border-2 transition-all active:scale-95 group",
                    product.stockLevel === 0 
                      ? "opacity-50 cursor-not-allowed border-slate-100 bg-slate-50" 
                      : "border-slate-100 bg-white hover:border-primary/50 hover:shadow-md hover:shadow-primary/5"
                  )}
                >
                  <div className="flex justify-between items-start w-full mb-2">
                    <h3 className="font-bold text-slate-900 leading-tight pr-2">{product.name}</h3>
                    <span className="font-bold text-slate-900 shrink-0">{formatCurrency(product.price)}</span>
                  </div>
                  <p className="text-xs text-slate-500 mb-4">{product.sku} • {product.category}</p>
                  
                  <div className="mt-auto flex justify-between items-center w-full pt-2">
                    <span className={cn(
                      "text-xs font-bold px-2 py-1 rounded",
                      product.stockLevel === 0 ? "bg-slate-200 text-slate-600" :
                      product.stockLevel < 10 ? "bg-rose-100 text-rose-700" : "bg-emerald-100 text-emerald-700"
                    )}>
                      {product.stockLevel} in stock
                    </span>
                    
                    {product.stockLevel > 0 && (
                      <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors">
                        <Plus className="w-4 h-4" />
                      </div>
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Cart Panel */}
      <div className="w-full lg:w-[400px] xl:w-[450px] flex flex-col bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden shrink-0">
        <div className="bg-slate-900 text-white p-6 shrink-0 flex items-center justify-between">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <ShoppingCart className="w-5 h-5" />
            Current Order
          </h2>
          <span className="bg-white/20 px-3 py-1 rounded-full text-sm font-semibold backdrop-blur-md">
            {cart.length} items
          </span>
        </div>

        <div className="flex-1 overflow-y-auto p-4 bg-slate-50/50">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-slate-400">
              <ShoppingCart className="w-16 h-16 mb-4 opacity-20" />
              <p className="text-lg">Cart is empty</p>
            </div>
          ) : (
            <div className="space-y-3">
              {cart.map(item => (
                <div key={item.product.id} className="bg-white border border-slate-200 p-4 rounded-xl flex flex-col gap-3 shadow-sm">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-bold text-slate-900">{item.product.name}</h4>
                      <p className="text-sm text-slate-500">{formatCurrency(item.product.price)} each</p>
                    </div>
                    <span className="font-bold text-slate-900">{formatCurrency(item.product.price * item.quantity)}</span>
                  </div>
                  
                  <div className="flex items-center justify-between mt-1">
                    <div className="flex items-center bg-slate-100 rounded-lg p-1">
                      <button 
                        onClick={() => updateQuantity(item.product.id, -1)}
                        className="w-8 h-8 flex items-center justify-center bg-white rounded shadow-sm text-slate-600 hover:text-slate-900 transition-colors"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="w-10 text-center font-bold text-slate-900">{item.quantity}</span>
                      <button 
                        onClick={() => updateQuantity(item.product.id, 1)}
                        className="w-8 h-8 flex items-center justify-center bg-white rounded shadow-sm text-slate-600 hover:text-slate-900 transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                    <button 
                      onClick={() => removeFromCart(item.product.id)}
                      className="text-rose-500 hover:text-rose-700 p-2 hover:bg-rose-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-6 border-t border-slate-200 bg-white shrink-0 space-y-6">
          <div className="space-y-3">
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
              <input 
                type="text" 
                placeholder="Patient Name (Optional)"
                value={patientName}
                onChange={e => setPatientName(e.target.value)}
                className="w-full pl-10 pr-4 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              />
            </div>
            <div className="relative">
              <Stethoscope className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
              <input 
                type="text" 
                placeholder="Doctor Name (Optional)"
                value={doctorName}
                onChange={e => setDoctorName(e.target.value)}
                className="w-full pl-10 pr-4 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              />
            </div>
          </div>

          <div className="space-y-2 pt-4 border-t border-slate-100 text-sm">
            <div className="flex justify-between text-slate-500">
              <span>Subtotal</span>
              <span className="font-medium text-slate-900">{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between text-slate-500">
              <span>Tax (5%)</span>
              <span className="font-medium text-slate-900">{formatCurrency(tax)}</span>
            </div>
            <div className="flex justify-between items-center pt-2 mt-2 border-t border-slate-100">
              <span className="font-bold text-slate-900">Total</span>
              <span className="text-2xl font-bold text-primary">{formatCurrency(total)}</span>
            </div>
          </div>

          <button
            onClick={handleCheckout}
            disabled={cart.length === 0 || createSaleMutation.isPending}
            className="w-full py-4 rounded-xl font-bold text-lg bg-primary text-white hover:bg-primary/90 shadow-lg shadow-primary/25 transition-all active:scale-95 disabled:opacity-50 disabled:active:scale-100 disabled:cursor-not-allowed"
          >
            {createSaleMutation.isPending ? 'Processing...' : 'Complete Checkout'}
          </button>
        </div>
      </div>
    </div>
  );
}
