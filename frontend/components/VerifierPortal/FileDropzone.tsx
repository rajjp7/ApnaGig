"use client";

import { useCallback, useRef, useState } from "react";
import { Upload } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  onLoad: (json: unknown) => void;
  className?: string;
};

export function FileDropzone({ onLoad, className }: Props) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const parseFile = useCallback(
    (file: File) => {
      if (!file.name.toLowerCase().endsWith(".gigcred")) {
        alert("Please upload a .gigcred file");
        return;
      }
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const text = String(e.target?.result ?? "");
          const cert = JSON.parse(text);
          onLoad(cert);
        } catch {
          alert("Invalid .gigcred file — could not parse JSON");
        }
      };
      reader.readAsText(file);
    },
    [onLoad]
  );

  return (
    <div className={cn("w-full", className)}>
      <input
        ref={inputRef}
        type="file"
        accept=".gigcred,application/json"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) parseFile(f);
          e.target.value = "";
        }}
      />
      <div
        onDragOver={(ev) => {
          ev.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(ev) => {
          ev.preventDefault();
          setDragging(false);
          const f = ev.dataTransfer.files?.[0];
          if (f) parseFile(f);
        }}
        onClick={() => inputRef.current?.click()}
        className={cn(
          "border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-colors bg-white",
          dragging ? "border-[#0D6E6E]/50 bg-[#0D6E6E]/5" : "border-gray-300 hover:border-[#0D6E6E]/30"
        )}
      >
        <Upload className="w-8 h-8 text-[#0D6E6E] mx-auto mb-3" />
        <p className="text-sm font-semibold text-[#1A1A2E]">
          Drag & drop a <span className="font-mono">.gigcred</span> certificate
        </p>
        <p className="text-xs text-[#6B7280] mt-1">or click to browse</p>
      </div>
    </div>
  );
}
