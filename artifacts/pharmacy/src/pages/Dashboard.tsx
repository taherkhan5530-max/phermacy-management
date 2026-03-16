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
      <div className="flex-1 flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (isError || !stats) {
    return (
      <div className="flex-1 flex items-center justify-center h-full">
        <div className="text-center bg-white p-8 rounded-2xl shadow-sm border border-rose-100">
          <AlertTriangle className="w-12 h-12 text-rose-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-slate-900">Failed to load dashboard</h2>
          <p className="text-slate-500 mt-2">Please check your connection and try again.</p>
        </div>
      </div>
    );
  }

  const statCards = [
    {
      title: "Total Medicines",
      value: stats.totalProducts.toString(),
      icon: PackageSearch,
      color: "text-blue-600",
      bg: "bg-blue-100",
    },
    {
      title: "Low Stock Items",
      value: stats.lowStockCount.toString(),
      icon: AlertTriangle,
      color: "text-rose-600",
      bg: "bg-rose-100",
      alert: stats.lowStockCount > 0,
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
      value: stats.totalSalesCount.toString(),
      icon: TrendingUp,
      color: "text-indigo-600",
      bg: "bg-indigo-100",
    },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl md:text-4xl font-bold text-slate-900 tracking-tight">Dashboard Overview</h1>
        <p className="text-slate-500 mt-2 text-lg">Welcome back. Here's what's happening in your pharmacy today.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, i) => (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            key={stat.title}
            className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 hover:shadow-md transition-all relative overflow-hidden group"
          >
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-semibold text-slate-500 mb-1">{stat.title}</p>
                <h3 className="text-3xl font-bold text-slate-900">{stat.value}</h3>
              </div>
              <div className={`p-3 rounded-xl ${stat.bg} ${stat.color} group-hover:scale-110 transition-transform`}>
                <stat.icon className="w-6 h-6" />
              </div>
            </div>
            
            {stat.alert && (
              <div className="absolute top-0 right-0 w-3 h-3 bg-rose-500 rounded-full m-4 animate-ping" />
            )}
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-rose-100 text-rose-600 rounded-lg">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <h2 className="text-xl font-bold text-slate-900">Attention Required: Low Stock</h2>
              </div>
            </div>
            
            {stats.lowStockItems.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-white border-b border-slate-100 text-xs uppercase tracking-wider text-slate-500">
                      <th className="p-4 font-semibold">Medicine</th>
                      <th className="p-4 font-semibold">Category</th>
                      <th className="p-4 font-semibold text-right">Current Stock</th>
                      <th className="p-4 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {stats.lowStockItems.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded bg-slate-100 flex items-center justify-center text-slate-500">
                              <PackageX className="w-4 h-4" />
                            </div>
                            <div>
                              <p className="font-semibold text-slate-900">{item.name}</p>
                              <p className="text-xs text-slate-500">{item.sku}</p>
                            </div>
                          </div>
                        </td>
                        <td className="p-4 text-sm text-slate-600">{item.category}</td>
                        <td className="p-4 text-right">
                          <span className="inline-flex items-center justify-center px-2.5 py-1 rounded-full text-sm font-bold bg-rose-100 text-rose-700">
                            {item.stockLevel} units
                          </span>
                        </td>
                        <td className="p-4">
                          <span className="text-xs font-semibold text-rose-600 bg-rose-50 px-2 py-1 rounded">Reorder Soon</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-12 text-center">
                <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Pill className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">Inventory Looks Good!</h3>
                <p className="text-slate-500 mt-1">No medicines are currently running low on stock.</p>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 h-full">
            <h2 className="text-xl font-bold text-slate-900 mb-6">Quick Actions</h2>
            
            <div className="space-y-4">
              <a href="/pos" className="flex items-center gap-4 p-4 rounded-xl border border-slate-200 hover:border-primary hover:bg-blue-50/50 transition-all group">
                <div className="w-10 h-10 bg-primary/10 text-primary rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                  <ShoppingCart className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900 group-hover:text-primary transition-colors">New Sale</h3>
                  <p className="text-sm text-slate-500">Open point of sale register</p>
                </div>
              </a>

              <a href="/inventory" className="flex items-center gap-4 p-4 rounded-xl border border-slate-200 hover:border-indigo-500 hover:bg-indigo-50/50 transition-all group">
                <div className="w-10 h-10 bg-indigo-100 text-indigo-600 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Package className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors">Add Inventory</h3>
                  <p className="text-sm text-slate-500">Register new medicine batches</p>
                </div>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
