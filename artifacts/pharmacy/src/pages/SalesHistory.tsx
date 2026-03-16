import { useState } from "react";
import { useListSales, useGetSale } from "@workspace/api-client-react";
import { formatCurrency } from "@/lib/utils";
import { format } from "date-fns";
import { Receipt, Search, User, Stethoscope, Clock, ChevronRight, X } from "lucide-react";

export default function SalesHistory() {
  const { data: sales = [], isLoading } = useListSales();
  const [selectedSaleId, setSelectedSaleId] = useState<number | null>(null);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Sales History</h1>
        <p className="text-muted-foreground mt-1">Review past transactions and prescription logs.</p>
      </div>

      <div className="bg-card rounded-2xl shadow-sm border border-slate-200/60 overflow-hidden">
        <div className="overflow-x-auto">
          {isLoading ? (
            <div className="p-12 text-center text-slate-500 animate-pulse">Loading records...</div>
          ) : sales.length === 0 ? (
            <div className="p-12 text-center text-slate-500">
              <Receipt className="w-12 h-12 mx-auto mb-3 text-slate-300" />
              <p className="text-lg font-medium text-slate-900">No sales yet</p>
            </div>
          ) : (
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-slate-500 uppercase bg-slate-50/80 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-4 font-semibold tracking-wider">Transaction ID</th>
                  <th className="px-6 py-4 font-semibold tracking-wider">Date & Time</th>
                  <th className="px-6 py-4 font-semibold tracking-wider">Patient / Doctor</th>
                  <th className="px-6 py-4 font-semibold tracking-wider text-right">Total Amount</th>
                  <th className="px-6 py-4 font-semibold tracking-wider text-center">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sales.map((sale) => (
                  <tr key={sale.id} className="hover:bg-slate-50 transition-colors group">
                    <td className="px-6 py-4 font-mono font-medium text-slate-600">
                      #{sale.id.toString().padStart(6, '0')}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-slate-900">
                        <Clock className="w-4 h-4 text-slate-400" />
                        {format(new Date(sale.timestamp), "MMM d, yyyy h:mm a")}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {sale.patientName ? (
                        <div className="flex items-center gap-1.5 font-medium text-slate-900">
                          <User className="w-3.5 h-3.5 text-blue-500" /> {sale.patientName}
                        </div>
                      ) : <span className="text-slate-400 italic">Walk-in</span>}
                      {sale.doctorName && (
                        <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-1">
                          <Stethoscope className="w-3.5 h-3.5" /> Dr. {sale.doctorName}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right font-bold text-slate-900">
                      {formatCurrency(sale.totalAmount)}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <button 
                        onClick={() => setSelectedSaleId(sale.id)}
                        className="inline-flex items-center justify-center p-2 text-primary hover:bg-primary/10 rounded-lg transition-colors"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {selectedSaleId && (
        <SaleDetailsModal saleId={selectedSaleId} onClose={() => setSelectedSaleId(null)} />
      )}
    </div>
  );
}

function SaleDetailsModal({ saleId, onClose }: { saleId: number, onClose: () => void }) {
  const { data: sale, isLoading } = useGetSale(saleId);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200"
        onClick={e => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b flex justify-between items-center bg-slate-900 text-white">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Receipt className="w-5 h-5 text-blue-400" />
            Receipt #{saleId.toString().padStart(6, '0')}
          </h2>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-full transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {isLoading || !sale ? (
          <div className="p-12 text-center text-slate-500">Loading details...</div>
        ) : (
          <div className="overflow-y-auto custom-scrollbar flex-1">
            <div className="p-6 bg-slate-50 border-b border-slate-200 text-sm">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-slate-500 mb-1">Date</p>
                  <p className="font-semibold text-slate-900">{format(new Date(sale.timestamp), "MMMM d, yyyy")}</p>
                  <p className="text-slate-600">{format(new Date(sale.timestamp), "h:mm a")}</p>
                </div>
                <div>
                  <p className="text-slate-500 mb-1">Prescription Details</p>
                  <p className="font-semibold text-slate-900">{sale.patientName ? `Patient: ${sale.patientName}` : "Walk-in Customer"}</p>
                  {sale.doctorName && <p className="text-slate-600 mt-1">Prescriber: Dr. {sale.doctorName}</p>}
                </div>
              </div>
            </div>

            <div className="p-6">
              <h3 className="font-bold text-slate-900 mb-4 border-b pb-2">Purchased Items</h3>
              <div className="space-y-4">
                {sale.items.map(item => (
                  <div key={item.id} className="flex justify-between items-center">
                    <div>
                      <p className="font-semibold text-slate-900">{item.productName}</p>
                      <p className="text-sm text-slate-500">{item.quantity} x {formatCurrency(item.priceAtSale)}</p>
                    </div>
                    <p className="font-bold text-slate-900">{formatCurrency(item.subtotal)}</p>
                  </div>
                ))}
              </div>

              <div className="mt-8 pt-4 border-t border-slate-200 space-y-2">
                <div className="flex justify-between text-slate-500">
                  <span>Subtotal</span>
                  <span>{formatCurrency(sale.subtotal)}</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Tax (5%)</span>
                  <span>{formatCurrency(sale.tax)}</span>
                </div>
                <div className="flex justify-between items-center mt-4 pt-4 border-t border-slate-200">
                  <span className="font-bold text-slate-900 text-lg">Total Paid</span>
                  <span className="font-extrabold text-primary text-2xl">{formatCurrency(sale.totalAmount)}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
