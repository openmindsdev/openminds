"use client";

import { useState } from "react";
import Link from "next/link";
import ThemeToggle from "./ThemeToggle";

interface HardwareNavbarProps {
  userName?: string | null;
  repoCount: number;
  signOutAction?: () => Promise<void>;
}

const KEYS = [
  { id: "01", label: "STORE", code: "MOD.IDX", href: "/store" },
  { id: "02", label: "MESH", code: "DNS.NET", href: "/store" },
  { id: "03", label: "PUBLISH", code: "GIT.ADD", href: "/submit" },
];

export default function HardwareNavbar({
  userName,
  repoCount,
  signOutAction,
}: HardwareNavbarProps) {
  const [activeKey, setActiveKey] = useState("01");
  const [dialAngle, setDialAngle] = useState(35);

  function handleKeyPress(id: string, idx: number) {
    setActiveKey(id);
    setDialAngle(35 + idx * 75);
  }

  return (
    <header className="sticky top-0 z-40 w-full bg-[var(--bg-canvas)]/90 backdrop-blur-xl border-b-2 border-[var(--border-strong)]">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-3">
        {/* Top Row: Brand Encoder + Live OLED Telemetry Screen + Auth/Theme */}
        <div className="flex items-center justify-between gap-3">
          {/* Left: Physical Rotary Encoder + Brand Stamp */}
          <Link
            href="/"
            onClick={() => setDialAngle((d) => d + 45)}
            className="group flex items-center gap-3.5 px-3.5 py-2 rounded-2xl bg-[var(--bg-surface)] border-2 border-[var(--border-strong)] border-b-4 transition-transform duration-300 ease-out hover:-translate-y-0.5 active:translate-y-0.5 active:border-b-2"
          >
            {/* Tactile Rotating Hardware Dial */}
            <div className="relative w-11 h-11 rounded-full bg-[var(--bg-elevated)] border-2 border-[var(--border-strong)] flex items-center justify-center shadow-inner">
              <div
                style={{ transform: `rotate(${dialAngle}deg)` }}
                className="w-full h-full rounded-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] flex justify-center pt-1"
              >
                <span className="w-1.5 h-3 rounded-full bg-[var(--accent)]" />
              </div>
            </div>

            <div>
              <div className="font-display font-extrabold text-lg sm:text-xl tracking-tight leading-none">
                openminds
              </div>
              <div className="font-mono text-[10px] text-[var(--ink-muted)] mt-1">
                TECHMINDS // HW-01
              </div>
            </div>
          </Link>

          {/* Center: Teenage Engineering OLED Screen + Mechanical Keys (Desktop) */}
          <div className="hidden lg:flex items-center gap-3">
            {/* Live Mini OLED Display */}
            <div className="h-14 px-4 rounded-2xl bg-[#090A0D] text-[#F2F4F7] border-2 border-[var(--border-strong)] flex items-center gap-4 font-mono">
              <div>
                <div className="text-[9px] text-[#FF5500] tracking-widest">CH-{activeKey} ACTIVE</div>
                <div className="text-xs font-bold tracking-tight mt-0.5">
                  {repoCount} REPOS ONLINE
                </div>
              </div>
              {/* Animated Equalizer Bars */}
              <div className="flex items-end gap-1 h-6 px-2 py-1 rounded bg-white/5">
                <span className="w-1 h-2 bg-[#10B981] animate-pulse" />
                <span className="w-1 h-4 bg-[#FF5500] animate-bounce" />
                <span className="w-1 h-3 bg-[#3B82F6] animate-pulse" />
                <span className="w-1 h-5 bg-[#10B981]" />
              </div>
            </div>

            {/* Tactile Mechanical Keycaps */}
            <nav className="flex items-center gap-2.5">
              {KEYS.map((k, idx) => {
                const pressed = activeKey === k.id;
                return (
                  <Link
                    key={k.id}
                    href={k.href}
                    onClick={() => handleKeyPress(k.id, idx)}
                    className={`w-28 h-14 px-3.5 py-2 rounded-2xl border-2 flex flex-col justify-between transition-all duration-200 ease-out ${
                      pressed
                        ? "bg-[var(--accent)] text-white border-[var(--border-strong)] border-b-2 translate-y-0.5"
                        : "bg-[var(--bg-surface)] border-[var(--border-strong)] border-b-4 hover:-translate-y-0.5 hover:border-[var(--accent)]"
                    }`}
                  >
                    <div className="flex items-center justify-between font-mono text-[9px] opacity-80">
                      <span>{k.id}</span>
                      <span>{k.code}</span>
                    </div>
                    <span className="font-display font-bold text-xs tracking-wider">
                      {k.label}
                    </span>
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Right: Theme Switch + Access Key */}
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-2xl bg-[var(--bg-surface)] border-2 border-[var(--border-strong)] border-b-4">
              <ThemeToggle />
            </div>

                        {userName && signOutAction ? (
              <div className="flex items-center gap-2.5">
                <div className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] font-mono text-[11px]">
                  <span className="w-2 h-2 rounded-full bg-[var(--status-ok)]" />
                  <span className="font-bold max-w-[110px] truncate">
                    {userName.split("@").at(0)}
                  </span>
                </div>
                <form action={signOutAction}>
                  <button
                    type="submit"
                    className="px-4 py-3 rounded-2xl font-mono text-xs font-bold uppercase bg-[var(--bg-surface)] border-2 border-[var(--border-strong)] border-b-4 hover:border-[var(--accent)] hover:text-[var(--accent)] active:translate-y-0.5 active:border-b-2 transition-all cursor-pointer"
                  >
                    EXIT
                  </button>
                </form>
              </div>
            ) : (

              <Link
                href="/auth"
                className="px-5 py-3 rounded-2xl font-mono text-xs font-bold uppercase bg-[var(--ink-main)] text-[var(--bg-canvas)] border-2 border-[var(--ink-main)] border-b-4 border-b-[var(--accent)] hover:bg-[var(--accent)] hover:text-white active:translate-y-0.5 active:border-b-2 transition-all"
              >
                SIGN IN
              </Link>
            )}
          </div>
        </div>

        {/* Mobile/Tablet Tactile Key Row (Always visible below lg) */}
        <nav className="grid grid-cols-3 gap-2 mt-2.5 lg:hidden">
          {KEYS.map((k, idx) => {
            const pressed = activeKey === k.id;
            return (
              <Link
                key={k.id}
                href={k.href}
                onClick={() => handleKeyPress(k.id, idx)}
                className={`px-3 py-2 rounded-xl border-2 font-mono text-[11px] font-bold flex items-center justify-between transition-all ${
                  pressed
                    ? "bg-[var(--accent)] text-white border-[var(--border-strong)] border-b-2 translate-y-0.5"
                    : "bg-[var(--bg-surface)] border-[var(--border-strong)] border-b-4"
                }`}
              >
                <span>{k.label}</span>
                <span className="text-[9px] opacity-75">{k.id}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
