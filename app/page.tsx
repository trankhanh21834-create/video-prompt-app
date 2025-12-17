// File: app/page.tsx
"use client";
import { useState } from 'react';
import { prompts } from './data'; 

export default function Home() {
  const [search, setSearch] = useState("");
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const filteredPrompts = prompts.filter((p) =>
    p.title.toLowerCase().includes(search.toLowerCase()) ||
    p.tag.toLowerCase().includes(search.toLowerCase())
  );

  const handleCopy = (text: string, id: number) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-200 p-6 font-sans">
      <div className="max-w-5xl mx-auto text-center py-10">
        <h1 className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-600 mb-4">
          Manix Clone Library
        </h1>
        <p className="text-slate-400 mb-8 text-lg">Kho tàng Prompt AI hữu ích cho mọi người</p>
        
        <input
          type="text"
          placeholder="🔍 Tìm kiếm prompt (VD: Jailbreak, Coding...)"
          className="w-full max-w-lg px-6 py-4 rounded-full bg-slate-800 border border-slate-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all text-lg shadow-lg"
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredPrompts.map((item) => (
          <div key={item.id} className="bg-slate-800/50 border border-slate-700 p-6 rounded-2xl hover:bg-slate-800 transition-all hover:border-blue-500/50 group relative shadow-md">
            <div className="flex justify-between items-start mb-3">
              <span className="px-3 py-1 text-xs font-bold rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">
                {item.tag}
              </span>
            </div>

            <h3 className="text-xl font-bold text-white mb-2">{item.title}</h3>
            <p className="text-slate-400 text-sm mb-4 line-clamp-2">{item.desc}</p>

            <div className="bg-slate-900 p-4 rounded-lg border border-slate-700/50 mb-4 relative overflow-hidden">
              <p className="text-xs text-slate-500 font-mono line-clamp-3">{item.content}</p>
              <div className="absolute bottom-0 left-0 w-full h-8 bg-gradient-to-t from-slate-900 to-transparent"></div>
            </div>

            <button
              onClick={() => handleCopy(item.content, item.id)}
              className={`w-full py-2.5 rounded-lg font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                copiedId === item.id
                  ? "bg-green-600 text-white"
                  : "bg-blue-600 hover:bg-blue-500 text-white"
              }`}
            >
              {copiedId === item.id ? "Đã Copy!" : "Copy Prompt"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}