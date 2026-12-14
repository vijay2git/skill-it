"use client";

import { useState, useCallback, ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface AnalysisStage {
  id: string;
  label: string;
  description: string;
}

export const ANALYSIS_STAGES: AnalysisStage[] = [
  { id: "connect", label: "CONNECT", description: "Validating repository access" },
  { id: "tree", label: "TREE", description: "Reading repository file structure" },
  { id: "classify", label: "CLASSIFY", description: "Detecting languages and file types" },
  { id: "manifests", label: "MANIFESTS", description: "Parsing dependency manifests" },
  { id: "stack", label: "STACK", description: "Identifying technology stack" },
  { id: "capabilities", label: "CAPABILITIES", description: "Extracting capabilities from evidence" },
  { id: "generate", label: "GENERATE", description: "Building skill package" },
  { id: "validate", label: "VALIDATE", description: "Checking generated output" },
  { id: "complete", label: "COMPLETE", description: "Analysis finished" },
];

export interface LogEntry {
  timestamp: string;
  stage: string;
  message: string;
  level: "info" | "warn" | "error";
}

export function StageProgress({ currentStage, percent }: { currentStage: string; percent?: number }) {
  const currentIndex = ANALYSIS_STAGES.findIndex((s) => s.id === currentStage);

  return (
    <div className="card-elevated p-6" role="status" aria-live="polite">
      <div className="flex items-center justify-between mb-6">
        <p className="technical-label">ANALYSIS PROGRESS</p>
        {percent !== undefined && (
          <p className="technical-value text-copper">{Math.round(percent)}%</p>
        )}
      </div>

      <div className="relative">
        <div className="absolute top-4 left-4 right-4 h-px bg-stone/20" aria-hidden="true" />
        <div
          className="absolute top-4 left-4 h-px bg-copper transition-all duration-500"
          style={{
            width: currentIndex >= 0 ? `${(currentIndex / (ANALYSIS_STAGES.length - 1)) * 100}%` : "0%",
          }}
          aria-hidden="true"
        />

        <div className="relative grid grid-cols-9 gap-2">
          {ANALYSIS_STAGES.map((stage, index) => {
            const isDone = index < currentIndex;
            const isCurrent = index === currentIndex;

            return (
              <div key={stage.id} className="flex flex-col items-center text-center">
                <div
                  className={cn(
                    "w-8 h-8 rounded-full border flex items-center justify-center transition-all duration-300 bg-obsidian relative z-10",
                    isDone && "border-copper bg-copper/10",
                    isCurrent && "border-copper border-2",
                    !isDone && !isCurrent && "border-stone/30"
                  )}
                >
                  {isDone ? (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="text-copper">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  ) : isCurrent ? (
                    <div className="w-2 h-2 rounded-full bg-copper animate-pulse" />
                  ) : (
                    <span className="technical-value text-xs text-stone">{index + 1}</span>
                  )}
                </div>
                <p className={cn(
                  "technical-label text-[10px] mt-2",
                  isCurrent ? "text-copper" : isDone ? "text-parchment" : "text-stone"
                )}>
                  {stage.label}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {currentIndex >= 0 && currentIndex < ANALYSIS_STAGES.length && (
        <p className="ui-text-muted text-sm mt-6 text-center">
          {ANALYSIS_STAGES[currentIndex].description}
        </p>
      )}
    </div>
  );
}

export function LogPanel({ entries, title = "ANALYSIS LOG" }: { entries: LogEntry[]; title?: string }) {
  if (entries.length === 0) return null;

  return (
    <div className="card-elevated overflow-hidden">
      <div className="px-4 py-3 border-b border-stone/10">
        <p className="technical-label">{title}</p>
      </div>
      <div className="max-h-64 overflow-y-auto p-4 space-y-1.5" aria-live="polite">
        {entries.map((entry, index) => (
          <div key={index} className="flex items-start gap-3 text-sm">
            <span className="technical-value text-xs text-stone flex-shrink-0">
              {entry.timestamp}
            </span>
            <span className={cn(
              "technical-label text-xs flex-shrink-0 w-24",
              entry.level === "error" && "text-copper",
              entry.level === "warn" && "text-amber-400",
              entry.level === "info" && "text-stone"
            )}>
              {entry.stage}
            </span>
            <span className={cn(
              "font-mono text-xs",
              entry.level === "error" ? "text-copper" : entry.level === "warn" ? "text-amber-400" : "text-parchment"
            )}>
              {entry.message}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function StatusBadge({ status }: { status: "pass" | "warn" | "fail" | "info" | "pending" }) {
  const styles = {
    pass: "text-copper border-copper/40 bg-copper/10",
    warn: "text-amber-400 border-amber-400/40 bg-amber-400/10",
    fail: "text-copper border-copper bg-copper/20",
    info: "text-stone border-stone/40 bg-stone/10",
    pending: "text-stone border-stone/20 bg-transparent",
  };

  return (
    <span className={cn("technical-label text-xs px-2 py-1 border rounded", styles[status])}>
      {status.toUpperCase()}
    </span>
  );
}

export function TabGroup({
  tabs,
  activeTab,
  onTabChange,
}: {
  tabs: { id: string; label: string }[];
  activeTab: string;
  onTabChange: (id: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-1 border-b border-stone/10 mb-8" role="tablist">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          role="tab"
          aria-selected={activeTab === tab.id}
          onClick={() => onTabChange(tab.id)}
          className={cn(
            "px-4 py-2.5 technical-label text-xs transition-colors border-b-2 -mb-px",
            activeTab === tab.id
              ? "text-copper border-copper"
              : "text-stone border-transparent hover:text-parchment"
          )}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

export function EmptyState({ icon, title, description }: { icon?: ReactNode; title: string; description: string }) {
  return (
    <div className="card-elevated p-12 text-center">
      {icon && <div className="mb-4 flex justify-center text-stone">{icon}</div>}
      <p className="editorial-heading text-xl mb-2">{title}</p>
      <p className="ui-text-muted text-sm max-w-md mx-auto">{description}</p>
    </div>
  );
}