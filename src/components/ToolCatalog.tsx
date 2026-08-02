import React, { useState } from "react";
import { TOOLS } from "../data/tools";
import { ToolCategory, ToolDefinition } from "../types";
import {
  FileText,
  MailCheck,
  Briefcase,
  Receipt,
  QrCode,
  FileCode,
  ImageOff,
  Search,
  Heading,
  Building2,
  Sparkles,
  ShoppingBag,
  Send,
  Share2,
  RefreshCw,
  ArrowRight,
} from "lucide-react";

interface Props {
  activeCategory: ToolCategory;
  onSelectCategory: (cat: ToolCategory) => void;
  onSelectTool: (toolId: string) => void;
}

// Map tool icon string to Lucide component
const getIconComponent = (iconName: string) => {
  switch (iconName) {
    case "FileText":
      return <FileText className="w-5 h-5" />;
    case "MailCheck":
      return <MailCheck className="w-5 h-5" />;
    case "Briefcase":
      return <Briefcase className="w-5 h-5" />;
    case "Receipt":
      return <Receipt className="w-5 h-5" />;
    case "QrCode":
      return <QrCode className="w-5 h-5" />;
    case "FileCode":
      return <FileCode className="w-5 h-5" />;
    case "ImageOff":
      return <ImageOff className="w-5 h-5" />;
    case "Search":
      return <Search className="w-5 h-5" />;
    case "Heading":
      return <Heading className="w-5 h-5" />;
    case "Building2":
      return <Building2 className="w-5 h-5" />;
    case "Sparkles":
      return <Sparkles className="w-5 h-5" />;
    case "ShoppingBag":
      return <ShoppingBag className="w-5 h-5" />;
    case "Send":
      return <Send className="w-5 h-5" />;
    case "Share2":
      return <Share2 className="w-5 h-5" />;
    case "RefreshCw":
      return <RefreshCw className="w-5 h-5" />;
    default:
      return <Sparkles className="w-5 h-5" />;
  }
};

export const ToolCatalog: React.FC<Props> = ({
  activeCategory,
  onSelectCategory,
  onSelectTool,
}) => {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredTools = TOOLS.filter((t) => {
    const matchesCategory = activeCategory === "all" || t.category === activeCategory;
    const matchesSearch =
      t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">
      {/* Search Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            AI SaaS Tools Directory
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            15 fully functional production productivity & content tools.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search tools..."
            className="w-full pl-10 pr-4 py-2 bg-[#0c0c0e] border border-slate-800 rounded-lg text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition"
          />
        </div>
      </div>

      {/* Grid of Tool Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredTools.map((tool, idx) => {
          // Subtle color variation for tool icon containers
          const colorVariants = [
            "bg-blue-500/10 text-blue-400",
            "bg-indigo-500/10 text-indigo-400",
            "bg-emerald-500/10 text-emerald-400",
            "bg-amber-500/10 text-amber-400",
            "bg-rose-500/10 text-rose-400",
            "bg-cyan-500/10 text-cyan-400",
            "bg-purple-500/10 text-purple-400",
          ];
          const colorClass = colorVariants[idx % colorVariants.length];

          return (
            <div
              key={tool.id}
              onClick={() => onSelectTool(tool.id)}
              className="bg-slate-900 border border-slate-800 p-5 rounded-xl hover:border-blue-500/50 transition-all cursor-pointer group flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className={`w-10 h-10 ${colorClass} rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform`}>
                    {getIconComponent(tool.iconName)}
                  </div>

                  {tool.badge && (
                    <span className="text-[10px] font-bold uppercase tracking-wider text-blue-400 bg-blue-500/10 border border-blue-500/20 px-2 py-0.5 rounded-md">
                      {tool.badge}
                    </span>
                  )}
                </div>

                <h3 className="text-sm font-bold text-white group-hover:text-blue-400 transition mb-1">
                  {tool.name}
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {tool.description}
                </p>
              </div>

              <div className="pt-4 mt-4 border-t border-slate-800/80 flex items-center justify-between text-xs font-semibold text-blue-400">
                <span>Launch Tool</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
