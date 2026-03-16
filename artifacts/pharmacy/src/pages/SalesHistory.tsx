import { useState } from "react";
import { useListSales, useGetSale } from "@workspace/api-client-react";
import { formatCurrency } from "@/lib/utils";
import { format } from "date-fns";
import { Receipt, Search, User, Stethoscope, Clock, ChevronRight, X } from "lucide-react";

export default function SalesHistory() {
  const { data: sales, isLoading } = useListSales();
  const [selectedSaleId, setSelectedSaleId] = useState<number | null>(null);
  const [patientSearch, setPatientSearch] = useState("");

  const { data: saleDetails, isLoading: detailsLoading } = useGetSale(
    selectedSaleId ?? 0,
    { query: { enabled: !!selectedSaleId } }
  );

  const filteredSales = sales?.filter((s) => {
    if (!patientSearch.trim()) return true;
    const q = patientSearch.toLowerCase();
    return (
      (s.patientName?.toLowerCase().includes(q) ?? false) ||
      (s.doctorName?.toLowerCase().includes(q) ?? false)
    );
  });

  return (
    <div className="max-w-7xl mx-auto space-y-6 h-full flex flex-col">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 shrink-0">
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Sales History</h1>
        <p className="text-slate-500 mt-1">Review past transactions and receipts.</p>
        <div className="mt-4 relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Search by patient or doctor..."
            value={patientSearch}
            onChange={(e) => setPatientSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
          />
        </div>
      </div>

      <div className="flex-1 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
        <div className="overflow-auto flex-1">
          {isLoading ? (
            <div className="p-12 text-center text-slate-500">Loading sales history...</div>
          ) : sales?.length === 0 ? (
            <div className="p-24 text-center">
              <Receipt className="w-16 h-16 mx-auto mb-4 text-slate-300" />
              <h3 className="text-xl font-bold text-slate-900">No Sales Yet</h3>
              <p className="text-slate-500 mt-2">Transactions will appear here once processed through POS.</p>
            </div>
          ) : filteredSales?.length === 0 ? (
            <div className="p-24 text-center">
              <Search className="w-16 h-16 mx-auto mb-4 text-slate-300" />
              <h3 className="text-xl font-bold text-slate-900">No Results</h3>
              <p className="text-slate-500 mt-2">No sales found for "<span className="font-medium">{patientSearch}</span>".</p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse relative">
              <thead className="sticky top-0 z-10 bg-slate-50 border-b border-slate-200 shadow-sm">
                <tr className="text-xs uppercase tracking-wider text-slate-500">
                  <th className="p-5 font-semibold">Sale ID / Date</th>
                  <th className="p-5 font-semibold">Patient & Doctor</th>
                  <th className="p-5 font-semibold text-right">Subtotal</th>
                  <th className="p-5 font-semibold text-right">Tax</th>
                  <th className="p-5 font-semibold text-right">Total</th>
                  <th className="p-5 font-semibold text-center w-16"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredSales?.map((sale) => (
                  <tr 
                    key={sale.id} 
                    onClick={() => setSelectedSaleId(sale.id)}
                    className="hover:bg-primary/5 cursor-pointer transition-colors group"
                  >
                    <td className="p-5">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                          <Receipt className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="font-bold text-slate-900">#ORD-{sale.id.toString().padStart(4, '0')}</p>
                          <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                            <Clock className="w-3 h-3" />
                            {format(new Date(sale.timestamp), "MMM d, yyyy • h:mm a")}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="p-5">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-sm">
                          <User className="w-3.5 h-3.5 text-slate-400" />
                          <span className={sale.patientName ? "text-slate-900 font-medium" : "text-slate-400 italic"}>
                            {sale.patientName || "Walk-in Customer"}
                          </span>
                        </div>
                        {sale.doctorName && (
                          <div className="flex items-center gap-2 text-sm">
                            <Stethoscope className="w-3.5 h-3.5 text-slate-400" />
                            <span className="text-slate-600">{sale.doctorName}</span>
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="p-5 text-right font-medium text-slate-600">{formatCurrency(sale.subtotal)}</td>
                    <td className="p-5 text-right font-medium text-slate-500">{formatCurrency(sale.tax)}</td>
                    <td className="p-5 text-right font-bold text-slate-900 text-lg">{formatCurrency(sale.totalAmount)}</td>
                    <td className="p-5 text-center">
                      <ChevronRight className="w-5 h-5 text-slate-300 mx-auto group-hover:text-primary transition-colors group-hover:translate-x-1" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Sale Details Modal */}
      {selectedSaleId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl my-8 relative flex flex-col max-h-full animate-in fade-in zoom-in-95 duration-200">
            {detailsLoading ? (
              <div className="p-16 text-center text-slate-500">Loading receipt details...</div>
            ) : saleDetails ? (
              <>
                <div className="p-6 border-b border-slate-100 flex items-center justify-between shrink-0 bg-slate-900 text-white rounded-t-2xl">
                  <div>
                    <h2 className="text-2xl font-bold">Receipt #ORD-{saleDetails.id.toString().padStart(4, '0')}</h2>
                    <p className="text-slate-400 text-sm mt-1">{format(new Date(saleDetails.timestamp), "MMMM d, yyyy • h:mm a")}</p>
                  </div>
                  <button 
                    onClick={() => setSelectedSaleId(null)}
                    className="p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-full transition-colors"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>
                
                <div className="p-6 overflow-y-auto bg-slate-50/50">
                  <div className="grid grid-cols-2 gap-6 mb-8">
                    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-2">
                        <User className="w-4 h-4" /> Patient Info
                      </p>
                      <p className="text-lg font-semibold text-slate-900">{saleDetails.patientName || "Walk-in Customer"}</p>
                    </div>
                    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-2">
                        <Stethoscope className="w-4 h-4" /> Prescribing Doctor
                      </p>
                      <p className="text-lg font-semibold text-slate-900">{saleDetails.doctorName || "N/A"}</p>
                    </div>
                  </div>

                  <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                    <table className="w-full text-left">
                      <thead className="bg-slate-50 border-b border-slate-100">
                        <tr className="text-xs uppercase tracking-wider text-slate-500">
                          <th className="px-6 py-3 font-semibold">Medicine</th>
                          <th className="px-6 py-3 font-semibold text-center">Qty</th>
                          <th className="px-6 py-3 font-semibold text-right">Price</th>
                          <th className="px-6 py-3 font-semibold text-right">Subtotal</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {saleDetails.items.map(item => (
                          <tr key={item.id}>
                            <td className="px-6 py-4 font-semibold text-slate-900">{item.productName}</td>
                            <td className="px-6 py-4 text-center text-slate-600 font-medium">{item.quantity}</td>
                            <td className="px-6 py-4 text-right text-slate-600">{formatCurrency(item.priceAtSale)}</td>
                            <td className="px-6 py-4 text-right font-bold text-slate-900">{formatCurrency(item.subtotal)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    
                    <div className="bg-slate-50 p-6 border-t border-slate-200 flex flex-col items-end gap-2 text-sm">
                      <div className="flex justify-between w-48 text-slate-600">
                        <span>Subtotal</span>
                        <span className="font-semibold text-slate-900">{formatCurrency(saleDetails.subtotal)}</span>
                      </div>
                      <div className="flex justify-between w-48 text-slate-600">
                        <span>Tax (5%)</span>
                        <span className="font-semibold text-slate-900">{formatCurrency(saleDetails.tax)}</span>
                      </div>
                      <div className="flex justify-between w-48 pt-3 border-t border-slate-200 mt-1">
                        <span className="font-bold text-slate-900 text-lg">Total</span>
                        <span className="font-bold text-primary text-xl">{formatCurrency(saleDetails.totalAmount)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
