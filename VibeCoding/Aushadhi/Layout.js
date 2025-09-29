import React from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Camera, BarChart3, Shield, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

import AppLogo from "../../../components/AppLogo";

const navigationItems = [
  {
    title: "Scanner",
    url: createPageUrl("Scanner"),
    icon: Camera,
  },
  {
    title: "Dashboard",
    url: createPageUrl("Dashboard"),
    icon: BarChart3,
  }
];

export default function Layout({ children, currentPageName }) {
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      <style>{`
        :root {
          --primary-blue: #0066cc;
          --primary-green: #00a86b;
          --warning-red: #dc2626;
          --warning-amber: #f59e0b;
          --success-green: #16a34a;
          --neutral-gray: #64748b;
        }
        
        /* Mobile optimizations */
        @media (max-width: 768px) {
          .mobile-safe-area {
            padding-bottom: env(safe-area-inset-bottom);
            padding-top: env(safe-area-inset-top);
          }
        }
      `}</style>
      
      {/* Mobile Header */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-blue-100 px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AppLogo size="w-10 h-10" />
            <div>
              <h1 className="font-bold text-lg bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent">
                Aushadhi-OCR
              </h1>
              <p className="text-xs text-slate-500 font-medium">Medicine Verification</p>
            </div>
          </div>
          
          <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="text-slate-600">
                <Menu className="w-6 h-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-80 bg-white/95 backdrop-blur-md">
              <SheetHeader className="pb-6">
                <SheetTitle className="flex items-center gap-3">
                  <AppLogo size="w-8 h-8" />
                  Menu
                </SheetTitle>
              </SheetHeader>
              
              <div className="space-y-2">
                {navigationItems.map((item) => (
                  <Link
                    key={item.title}
                    to={item.url}
                    onClick={() => setIsMenuOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                      location.pathname === item.url 
                        ? 'bg-blue-50 text-blue-700 shadow-sm' 
                        : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <item.icon className="w-5 h-5" />
                    <span className="font-medium">{item.title}</span>
                  </Link>
                ))}
              </div>
              
              <div className="absolute bottom-6 left-6 right-6">
                <div className="p-4 bg-amber-50 rounded-xl border border-amber-200">
                  <p className="text-sm font-medium text-amber-800 mb-2">Safety Notice</p>
                  <p className="text-xs text-amber-700">
                    This tool aids identification but doesn't replace professional medical advice.
                  </p>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </header>

      {/* Main Content */}
      <main className="min-h-[calc(100vh-80px)] mobile-safe-area">
        {children}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-blue-100 px-4 py-2 mobile-safe-area z-50">
        <div className="flex items-center justify-around max-w-sm mx-auto">
          {navigationItems.map((item) => (
            <Link
              key={item.title}
              to={item.url}
              className={`flex flex-col items-center gap-1 px-4 py-2 rounded-xl transition-all duration-200 ${
                location.pathname === item.url 
                  ? 'text-blue-600 bg-blue-50' 
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <item.icon className="w-6 h-6" />
              <span className="text-xs font-medium">{item.title}</span>
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}