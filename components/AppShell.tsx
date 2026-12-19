"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  AlertTriangle,
  Building2,
  Compass,
  Download,
  HeartHandshake,
  Info,
  Menu,
  PlayCircle,
  Radio,
  RotateCcw,
  ShieldAlert,
  UserCheck,
  X,
} from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { useFrostlink } from "@/lib/store";
import { DemoRole } from "@/lib/types";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/command", label: "Command Center", icon: Radio },
  { href: "/citizen", label: "Citizen Portal", icon: ShieldAlert },
  { href: "/volunteer", label: "Volunteers", icon: HeartHandshake },
  { href: "/shelters", label: "Shelters", icon: Building2 },
  { href: "/demo", label: "Guided Demo", icon: PlayCircle },
  { href: "/about", label: "About & Safety", icon: Info },
];

const ROLE_OPTIONS: { role: DemoRole; label: string; route: string }[] = [
  { role: "coordinator", label: "Coordinator", route: "/command" },
  { role: "citizen", label: "Citizen", route: "/citizen" },
  { role: "volunteer", label: "Volunteer", route: "/volunteer" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { activeRole, setActiveRole, resetDemoData, exportDemoData, incidents, storageWarning } =
    useFrostlink();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const forgottenCount = incidents.filter(
    (i) => i.forgottenProtocol.isFlagged && !i.forgottenProtocol.addressed && i.status !== "resolved"
  ).length;

  const handleRoleSwitch = (role: DemoRole, route: string) => {
    setActiveRole(role);
    router.push(route);
  };

  const handleExport = () => {
    const json = exportDemoData();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `frostlink-demo-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#07111F] text-[#F5F8FC]">
      {/* Persistent Safety & Simulation Banner */}
      <div className="bg-[#101D30] border-b border-[#56C8F5]/20 px-4 py-1.5 text-xs text-[#93A4B8]">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-3.5 h-3.5 text-[#FFB547] shrink-0" />
            <span>
              <strong className="text-[#F5F8FC]">SIMULATED PROTOTYPE:</strong> FROSTLINK is a
              demonstration prototype, not an official emergency dispatch service. In immediate
              danger, contact your local emergency number.
            </span>
          </div>
          <div className="flex items-center gap-3 text-[11px]">
            <span className="inline-flex items-center gap-1.5 text-[#56C8F5]">
              <Compass className="w-3 h-3" />
              Simulated Minneapolis Winter Zone
            </span>
          </div>
        </div>
      </div>

      {/* Main Navigation Header */}
      <header className="sticky top-0 z-40 bg-[#07111F]/90 backdrop-blur-md border-b border-[#56C8F5]/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          {/* Brand */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
            <BrandLogo className="w-9 h-9 transition-transform group-hover:scale-105" />
            <div className="leading-tight">
              <div className="font-bold tracking-wider text-sm sm:text-base text-[#F5F8FC]">
                FROST<span className="text-[#56C8F5]">LINK</span>
              </div>
              <div className="text-[10px] text-[#93A4B8] hidden sm:block">
                Winter Emergency Response Network
              </div>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Primary Navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors relative",
                    active
                      ? "bg-[#56C8F5]/15 text-[#56C8F5] border border-[#56C8F5]/30"
                      : "text-[#93A4B8] hover:text-[#F5F8FC] hover:bg-[#101D30]"
                  )}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                  {item.href === "/command" && forgottenCount > 0 && (
                    <span
                      title={`${forgottenCount} active Forgotten People Protocol flags`}
                      className="ml-0.5 px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-[#FF4D5A] text-white"
                    >
                      {forgottenCount}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Controls: Demo Role Switcher + Reset + Export */}
          <div className="hidden md:flex items-center gap-2">
            <div
              className="flex items-center bg-[#101D30] border border-[#56C8F5]/20 rounded-lg p-0.5"
              title="Demo Role Switcher (Simulated View Only — Not Production Authentication)"
            >
              <span className="px-2 text-[10px] uppercase tracking-wider text-[#93A4B8] flex items-center gap-1">
                <UserCheck className="w-3 h-3 text-[#56C8F5]" />
                Demo View
              </span>
              {ROLE_OPTIONS.map((opt) => (
                <button
                  key={opt.role}
                  type="button"
                  onClick={() => handleRoleSwitch(opt.role, opt.route)}
                  className={cn(
                    "px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer",
                    activeRole === opt.role
                      ? "bg-[#56C8F5] text-[#07111F] font-semibold"
                      : "text-[#93A4B8] hover:text-[#F5F8FC]"
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleExport}
              title="Export simulated demo data (JSON)"
              className="p-2 rounded-lg bg-[#101D30] border border-[#56C8F5]/20 text-[#93A4B8] hover:text-[#56C8F5] hover:border-[#56C8F5]/40 transition-colors cursor-pointer"
              aria-label="Export Demo JSON"
            >
              <Download className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setConfirmResetOpen(true)}
              title="Reset simulated demo dataset"
              className="p-2 rounded-lg bg-[#101D30] border border-[#56C8F5]/20 text-[#93A4B8] hover:text-[#FFB547] hover:border-[#FFB547]/40 transition-colors cursor-pointer"
              aria-label="Reset Demo Data"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          {/* Mobile menu toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="lg:hidden p-2 rounded-lg bg-[#101D30] border border-[#56C8F5]/20 text-[#F5F8FC]"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-[#56C8F5]/15 bg-[#0B1729] px-4 py-4 space-y-4">
            <div className="grid grid-cols-2 gap-2">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(
                      "px-3 py-2.5 rounded-lg text-xs font-medium flex items-center gap-2 border",
                      active
                        ? "bg-[#56C8F5]/15 text-[#56C8F5] border-[#56C8F5]/30"
                        : "bg-[#101D30] text-[#93A4B8] border-[#56C8F5]/10"
                    )}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#56C8F5]/15">
              <div className="flex items-center gap-1">
                {ROLE_OPTIONS.map((opt) => (
                  <button
                    key={opt.role}
                    type="button"
                    onClick={() => {
                      handleRoleSwitch(opt.role, opt.route);
                      setMobileMenuOpen(false);
                    }}
                    className={cn(
                      "px-2.5 py-1.5 rounded-md text-xs font-medium",
                      activeRole === opt.role
                        ? "bg-[#56C8F5] text-[#07111F] font-semibold"
                        : "bg-[#101D30] text-[#93A4B8]"
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setConfirmResetOpen(true);
                }}
                className="px-3 py-1.5 rounded-md text-xs bg-[#101D30] text-[#FFB547] border border-[#FFB547]/30 flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Demo
              </button>
            </div>
          </div>
        )}
      </header>

      {storageWarning && (
        <div className="bg-[#FFB547]/15 border-b border-[#FFB547]/30 px-4 py-2 text-xs text-[#FFB547] text-center">
          {storageWarning}
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Footer */}
      <footer className="border-t border-[#56C8F5]/15 bg-[#060E1A] mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="flex items-center gap-2">
              <BrandLogo className="w-7 h-7" />
              <span className="font-bold tracking-wider text-sm">
                FROST<span className="text-[#56C8F5]">LINK</span>
              </span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-[#56C8F5]/10 text-[#56C8F5] border border-[#56C8F5]/25">
                Hackstead: Winterfest
              </span>
            </div>
            <p className="text-xs text-[#93A4B8] leading-relaxed">
              FROSTLINK is a demonstration prototype, not an official emergency dispatch service. It
              does not replace local emergency services. In immediate danger, contact your local
              emergency number. All incidents, shelters, and volunteer records shown are simulated.
            </p>
          </div>
          <div className="flex flex-wrap gap-4 text-xs text-[#93A4B8]">
            <Link href="/command" className="hover:text-[#56C8F5]">
              Command Center
            </Link>
            <Link href="/citizen/report" className="hover:text-[#56C8F5]">
              Report SOS
            </Link>
            <Link href="/volunteer" className="hover:text-[#56C8F5]">
              Volunteer Portal
            </Link>
            <Link href="/shelters" className="hover:text-[#56C8F5]">
              Shelters
            </Link>
            <Link href="/about" className="hover:text-[#56C8F5]">
              Safety & Architecture
            </Link>
          </div>
        </div>
      </footer>

      {/* Confirm Reset Modal */}
      {confirmResetOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-dialog-title"
        >
          <div className="frost-card-elevated rounded-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#FFB547]/15 border border-[#FFB547]/30 flex items-center justify-center text-[#FFB547]">
                <RotateCcw className="w-5 h-5" />
              </div>
              <div>
                <h2 id="reset-dialog-title" className="font-semibold text-base text-[#F5F8FC]">
                  Reset Demo Dataset?
                </h2>
                <p className="text-xs text-[#93A4B8]">
                  Restores the 5 seeded winter scenarios, volunteers, and shelters.
                </p>
              </div>
            </div>
            <p className="text-sm text-[#93A4B8]">
              Any custom SOS reports, status updates, or shelter edits stored in your browser will
              be cleared and replaced with the original Hackstead: Winterfest demonstration scenarios.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="px-4 py-2 rounded-lg text-xs font-medium bg-[#101D30] text-[#93A4B8] hover:text-[#F5F8FC] border border-[#56C8F5]/20 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  resetDemoData();
                  setConfirmResetOpen(false);
                }}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#FFB547] text-[#07111F] hover:bg-[#ffc368] cursor-pointer"
              >
                Reset Dataset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
