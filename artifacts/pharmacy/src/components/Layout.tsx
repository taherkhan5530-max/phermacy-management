import { Link, useLocation } from "wouter";
import { 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  History, 
  ActivitySquare
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Inventory", href: "/inventory", icon: Package },
  { name: "Point of Sale", href: "/pos", icon: ShoppingCart },
  { name: "Sales History", href: "/sales", icon: History },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">
      {/* Sidebar */}
      <aside className="w-72 bg-white border-r border-slate-200 flex flex-col shadow-sm z-10 hidden md:flex">
        <div className="h-20 flex items-center px-8 border-b border-slate-100">
          <ActivitySquare className="w-8 h-8 text-primary mr-3" />
          <div>
            <h1 className="text-xl font-bold text-slate-900 leading-tight">PharmaCore</h1>
            <p className="text-xs text-slate-500 font-medium">Management System</p>
          </div>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = location === item.href;
            return (
              <Link 
                key={item.name} 
                href={item.href}
                className={cn(
                  "flex items-center px-4 py-3.5 rounded-xl transition-all duration-200 group font-medium",
                  isActive 
                    ? "bg-primary text-white shadow-md shadow-primary/20 translate-x-1" 
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 hover:translate-x-1"
                )}
              >
                <item.icon className={cn("w-5 h-5 mr-3 transition-colors", isActive ? "text-white" : "text-slate-400 group-hover:text-primary")} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="p-6 border-t border-slate-100">
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
            <p className="text-sm font-semibold text-slate-900">System Status</p>
            <div className="flex items-center mt-2 text-xs text-emerald-600 font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-500 mr-2 animate-pulse" />
              All services operational
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile nav (bottom) */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 flex justify-around p-3 z-50">
        {navItems.map((item) => {
          const isActive = location === item.href;
          return (
            <Link key={item.name} href={item.href} className="flex flex-col items-center">
              <div className={cn("p-2 rounded-xl", isActive ? "bg-primary/10 text-primary" : "text-slate-500")}>
                <item.icon className="w-6 h-6" />
              </div>
              <span className={cn("text-[10px] mt-1 font-medium", isActive ? "text-primary" : "text-slate-500")}>
                {item.name}
              </span>
            </Link>
          );
        })}
      </div>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden relative">
        <div className="flex-1 overflow-auto p-4 md:p-8 pb-24 md:pb-8">
          {children}
        </div>
      </main>
    </div>
  );
}
