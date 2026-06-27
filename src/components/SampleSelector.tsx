import React from "react";
import { samples, SampleNfse } from "../data/samples";
import { FileText, Calculator, BadgeAlert, Layers } from "lucide-react";

interface SampleSelectorProps {
  onSelectSample: (sample: SampleNfse) => void;
  selectedSampleId: string | null;
}

export default function SampleSelector({ onSelectSample, selectedSampleId }: SampleSelectorProps) {
  const getIcon = (id: string) => {
    switch (id) {
      case "simples-nacional":
        return <Layers className="w-5 h-5 text-indigo-400" />;
      case "consultoria-federal":
        return <Calculator className="w-5 h-5 text-blue-400" />;
      case "limite-dispensa":
        return <BadgeAlert className="w-5 h-5 text-amber-400" />;
      case "limpeza-mao-de-obra":
        return <FileText className="w-5 h-5 text-emerald-400" />;
      default:
        return <FileText className="w-5 h-5 text-slate-400" />;
    }
  };

  return (
    <div id="sample-selector-container" className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
          Modelos de Teste (Cenários Fiscais)
        </h3>
        <span className="text-[10px] font-bold bg-slate-800/80 text-indigo-300 border border-slate-700/50 px-2 py-0.5 rounded-md uppercase tracking-wider">
          Clique para testar
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {samples.map((sample) => {
          const isSelected = selectedSampleId === sample.id;
          return (
            <button
              key={sample.id}
              id={`sample-btn-${sample.id}`}
              onClick={() => onSelectSample(sample)}
              className={`text-left p-4 rounded-xl border transition-all duration-200 outline-none hover:shadow-lg cursor-pointer ${
                isSelected
                  ? "border-indigo-500/60 bg-indigo-950/20 shadow-indigo-950/40 ring-1 ring-indigo-500/30"
                  : "border-slate-800 bg-slate-900/30 hover:border-slate-700 hover:bg-slate-900/60"
              }`}
            >
              <div className="flex items-start gap-3">
                <div className={`p-2 rounded-lg shrink-0 border ${
                  isSelected ? "bg-indigo-950/50 border-indigo-500/30" : "bg-slate-800/80 border-slate-700/50"
                }`}>
                  {getIcon(sample.id)}
                </div>
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`font-semibold text-sm truncate ${
                      isSelected ? "text-indigo-300 font-bold" : "text-slate-200"
                    }`}>
                      {sample.title}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 line-clamp-1">
                    {sample.description}
                  </p>
                  <p className="text-[11px] text-slate-500 leading-normal line-clamp-2 italic pt-1">
                    "{sample.scenario}"
                  </p>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
