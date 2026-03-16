import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle } from "lucide-react";
import { Link } from "wouter";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-slate-50 p-4">
      <Card className="w-full max-w-md mx-4 shadow-xl border-slate-200">
        <CardContent className="pt-10 pb-8 px-8 flex flex-col items-center">
          <div className="w-20 h-20 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center mb-6">
            <AlertCircle className="h-10 w-10" />
          </div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">404</h1>
          <p className="text-lg text-slate-600 mb-8 text-center">
            The page you are looking for does not exist or has been moved.
          </p>
          <Link href="/">
            <button className="bg-primary hover:bg-primary/90 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-primary/25 transition-all active:scale-95">
              Return to Dashboard
            </button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
