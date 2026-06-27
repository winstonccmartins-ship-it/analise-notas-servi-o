import React, { useState } from "react";
import { NfseAnalysisResponse } from "../types";
import { Copy, Check, FileJson, Download } from "lucide-react";

interface RawJsonOutputProps {
  data: NfseAnalysisResponse;
}

export default function RawJsonOutput({ data }: RawJsonOutputProps) {
  const [copied, setCopied] = useState(false);

  const jsonString = JSON.stringify(data, null, 2);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(jsonString);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Falha ao copiar JSON:", err);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([jsonString], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `analise_nfse_${data.analise_cadastral_e_extracao.numero_nota || "extraido"}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div id="raw-json-output-card" className="bg-slate-900 rounded-2xl border border-slate-800 p-6 flex flex-col h-[650px] shadow-2xl relative overflow-hidden">
      {/* Header bar */}
      <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-slate-950 border border-slate-800 text-indigo-400">
            <FileJson className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-semibold text-white text-sm">Payload de Saída do Microsserviço</h4>
            <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">JSON Válido (Padrão RFC 8259)</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Download Button */}
          <button
            type="button"
            onClick={handleDownload}
            title="Download JSON"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-850 border border-slate-800 text-xs font-medium text-slate-300 hover:text-white transition-all cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Salvar</span>
          </button>

          {/* Copy Button */}
          <button
            type="button"
            onClick={handleCopy}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border text-xs font-medium transition-all duration-200 cursor-pointer ${
              copied
                ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                : "bg-indigo-600 hover:bg-indigo-500 text-white border-transparent"
            }`}
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Copiado!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copiar JSON</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Code Area */}
      <div className="flex-1 overflow-auto rounded-xl bg-slate-950 p-4 border border-slate-850 font-mono text-xs leading-relaxed text-slate-300">
        <pre className="whitespace-pre-wrap word-break-all select-all">{jsonString}</pre>
      </div>

      {/* Footer warning */}
      <div className="mt-4 flex items-center justify-between text-[10px] text-slate-500 font-medium uppercase tracking-wider border-t border-slate-800 pt-3">
        <span>Estrutura rigorosa: extração, inss, federais</span>
        <span>Suporta integração RESTful direta</span>
      </div>
    </div>
  );
}
