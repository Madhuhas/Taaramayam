"use client";
import { useState } from "react";
import { Spinner } from "@/components/ui/Spinner";

interface LocationBarProps {
  name: string;
  loading: boolean;
  error: string | null;
  onDetect: () => void;
  onSearch: (query: string) => void;
}

export function LocationBar({ name, loading, error, onDetect, onSearch }: LocationBarProps) {
  const [input, setInput] = useState("");
  const [showInput, setShowInput] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (input.trim()) {
      onSearch(input.trim());
      setShowInput(false);
      setInput("");
    }
  }

  if (showInput) {
    return (
      <form onSubmit={handleSubmit} className="flex items-center gap-1.5 sm:gap-2">
        <input
          autoFocus
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Search city..."
          className="w-32 sm:w-44 rounded-lg border border-[#1e293b] bg-[#0f172a] px-3 py-1.5 text-sm text-[#f8fafc] placeholder-slate-500 outline-none focus:border-[#38bdf8]/50"
        />
        <button
          type="submit"
          className="rounded-lg bg-[#38bdf8]/10 px-3 py-1.5 text-sm text-[#38bdf8] hover:bg-[#38bdf8]/20 transition-colors"
        >
          Go
        </button>
        <button
          type="button"
          onClick={() => setShowInput(false)}
          className="text-slate-500 hover:text-slate-300 text-sm px-1 py-1.5"
        >
          ✕
        </button>
      </form>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={() => setShowInput(true)}
        className="flex items-center gap-1.5 text-sm text-slate-300 hover:text-[#38bdf8] transition-colors min-w-0"
      >
        {loading ? (
          <Spinner className="h-3.5 w-3.5 shrink-0" />
        ) : (
          <span className="text-[#38bdf8] shrink-0">📍</span>
        )}
        <span className="truncate max-w-[110px] sm:max-w-[200px]">
          {name || "Set location"}
        </span>
      </button>
      {error && <span className="text-xs text-red-400">{error}</span>}
    </div>
  );
}
