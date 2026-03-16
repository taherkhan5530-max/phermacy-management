import { useGetDashboardStats } from "@workspace/api-client-react";
import { formatCurrency } from "@/lib/utils";
import { 
  PackageSearch, 
  AlertTriangle, 
  CircleDollarSign, 
  TrendingUp,
  PackageX,
  Pill,
  ShoppingCart,
  Package
} from "lucide-react";
import { motion } from "framer-motion";
import { format } from "date-fns";

export default function Dashboard() {
  const { data: stats, isLoading, isError } = useGetDashboardStats();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full min-h-[400px]">
        <div className="animate-spin w-10 h-10 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (isError || !stats) {
    return (
      <div className="bg-destructive/10 text-destructive p-6 rounded-2xl border border-destructive/20 flex items-center gap-3">
        <AlertTriangle className="w-6 h-6" />
        <div>
          <h3 className="font-bold">Failed to load dashboard</h3>
          <p className="text-sm opacity-90">Please check your connection and try again.</p>
        </div>
      </div>
    );
  }

  const statCards = [
    {
      title: "Total Medicines",
      value: stats.totalProducts.toLocaleString(),
      icon: PackageSearch,
      color: "text-blue-600",
      bg: "bg-blue-100",
    },
    {
      title: "Low Stock Items",
      value: stats.lowStockCount.toLocaleString(),
      icon: AlertTriangle,
      color: "text-rose-600",
      bg: "bg-rose-100",
    },
    {
      title: "Today's Sales",
      value: formatCurrency(stats.totalSalesToday),
      icon: CircleDollarSign,
      color: "text-emerald-600",
      bg: "bg-emerald-100",
    },
    {
      title: "Orders Today",
      value: stats.totalSalesCount.toLocaleString(),
      icon: TrendingUp,
      color: "text-indigo-600",
      bg: "bg-indigo-100",
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Dashboard Overview</h1>
        <p className="text-muted-foreground mt-1">Welcome back. Here's what's happening in your pharmacy today.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {statCards.map((card, idx) => (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            key={card.title}
            className="bg-card p-6 rounded-2xl shadow-sm border border-slate-200/60 hover:shadow-md transition-shadow relative overflow-hidden group"
          >
            <div className="flex justify-between items-start relative z-10">
              <div>
                <p className="text-sm font-medium text-slate-500">{card.title}</p>
                <h3 className="text-2xl font-bold mt-2 text-slate-900">{card.value}</h3>
              </div>
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${card.bg} ${card.color}`}>
                <card.icon className="w-6 h-6" />
              </div>
            </div>
            <div className={`absolute -right-6 -top-6 w-24 h-24 rounded-full opacity-0 group-hover:opacity-10 transition-opacity duration-500 ${card.bg}`} />
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-card rounded-2xl shadow-sm border border-slate-200/60 p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <AlertTriangle className="text-rose-500 w-5 h-5" />
                Attention Required: Low Stock
              </h2>
            </div>
            
            {stats.lowStockItems.length === 0 ? (
              <div className="text-center py-12 px-4 rounded-xl border-2 border-dashed border-slate-200">
                <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Pill className="w-6 h-6" />
                </div>
                <h3 className="font-semibold text-slate-900">Inventory is healthy</h3>
                <p className="text-sm text-slate-500 mt-1">No items are currently running low on stock.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="pb-3 font-semibold">Medicine</th>
                      <th className="pb-3 font-semibold">Category</th>
                      <th className="pb-3 font-semibold text-right">Current Stock</th>
                      <th className="pb-3 font-semibold text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.lowStockItems.map((item) => (
                      <tr key={item.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/50 transition-colors">
                        <td className="py-4 font-medium text-slate-900 flex items-center gap-3">
                          <div className="w-8 h-8 rounded bg-rose-50 flex items-center justify-center text-rose-500">
                            <PackageX className="w-4 h-4" />
                          </div>
                          {item.name}
                        </td>
                        <td className="py-4 text-slate-600">{item.category}</td>
                        <td className="py-4 font-semibold text-rose-600 text-right">{item.stockLevel} units</td>
                        <td className="py-4 text-right">
                          <span className="inline-flex px-2 py-1 rounded-full text-xs font-semibold bg-rose-100 text-rose-700">
                            Reorder Soon
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        <div className="bg-card rounded-2xl shadow-sm border border-slate-200/60 p-6">
          <h2 className="text-xl font-bold mb-6">Quick Actions</h2>
          <div className="space-y-3">
            <a href="/pos" className="flex items-center gap-4 p-4 rounded-xl border border-slate-200 hover:border-primary hover:bg-blue-50/50 transition-all group">
              <div className="w-10 h-10 bg-primary/10 text-primary rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                <ShoppingCart className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-semibold text-slate-900">New Sale</h4>
                <p className="text-xs text-slate-500">Open point of sale register</p>
              </div>
            </a>
            <a href="/inventory" className="flex items-center gap-4 p-4 rounded-xl border border-slate-200 hover:border-indigo-500 hover:bg-indigo-50/50 transition-all group">
              <div className="w-10 h-10 bg-indigo-100 text-indigo-600 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                <Package className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-semibold text-slate-900">Add Inventory</h4>
                <p className="text-xs text-slate-500">Register new medicine batches</p>
              </div>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
