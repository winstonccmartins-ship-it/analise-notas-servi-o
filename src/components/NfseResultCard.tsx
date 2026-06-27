import React from "react";
import { AnaliseCadastralEExtracao } from "../types";
import { Building2, Users, FileText, Landmark, ShieldAlert, BadgeCheck } from "lucide-react";

interface NfseResultCardProps {
  data: AnaliseCadastralEExtracao;
}

export default function NfseResultCard({ data }: NfseResultCardProps) {
  const getRiskColor = (level: string | null) => {
    switch (level) {
      case "Alto":
        return "bg-red-500/10 text-red-400 border-red-500/30";
      case "Médio":
        return "bg-amber-500/10 text-amber-400 border-amber-500/30";
      case "Baixo":
        return "bg-blue-500/10 text-blue-400 border-blue-500/30";
      default:
        return "bg-emerald-500/10 text-emerald-450 border-emerald-500/30";
    }
  };

  const formatCurrency = (val: number | null) => {
    if (val === null || val === undefined) return "R$ 0,00";
    return val.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  };

  return (
    <div id="result-cadastral" className="grid grid-cols-1 xl:grid-cols-3 gap-6">
      {/* Col 1: Prestador & Tomador */}
      <div className="xl:col-span-2 space-y-6">
        {/* Prestador */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
          <div className="flex items-center gap-2.5 pb-4 mb-4 border-b border-slate-800">
            <div className="p-2 rounded-lg bg-slate-800/80 border border-slate-700/50 text-indigo-400">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-semibold text-white text-sm">Prestador de Serviços</h4>
              <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">Dados Cadastrais Extraídos</p>
            </div>
            {data.prestador.simples_nacional !== null && (
              <span
                className={`ml-auto text-xs px-2.5 py-1 rounded-full font-semibold border ${
                  data.prestador.simples_nacional
                    ? "bg-indigo-500/10 text-indigo-300 border-indigo-500/30"
                    : "bg-slate-850 text-slate-300 border-slate-750"
                }`}
              >
                {data.prestador.simples_nacional ? "Simples Nacional" : "Lucro Presumido / Real"}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Razão Social</span>
              <p className="text-xs font-semibold text-slate-200 break-words">{data.prestador.razao_social || "Não identificado"}</p>
            </div>
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">CNPJ</span>
              <p className="text-xs font-mono font-semibold text-slate-300">{data.prestador.cnpj || "Não identificado"}</p>
            </div>
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Inscrição Municipal</span>
              <p className="text-xs font-semibold text-slate-300">{data.prestador.inscricao_municipal || "Não identificado"}</p>
            </div>
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Endereço</span>
              <p className="text-xs text-slate-400 leading-normal">{data.prestador.endereco || "Não identificado"}</p>
            </div>
          </div>
        </div>

        {/* Tomador */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
          <div className="flex items-center gap-2.5 pb-4 mb-4 border-b border-slate-800">
            <div className="p-2 rounded-lg bg-slate-800/80 border border-slate-700/50 text-indigo-400">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-semibold text-white text-sm">Tomador de Serviços</h4>
              <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">Dados Cadastrais Extraídos</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Razão Social</span>
              <p className="text-xs font-semibold text-slate-200 break-words">{data.tomador.razao_social || "Não identificado"}</p>
            </div>
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">CNPJ</span>
              <p className="text-xs font-mono font-semibold text-slate-300">{data.tomador.cnpj || "Não identificado"}</p>
            </div>
            <div className="col-span-1 md:col-span-2 space-y-1">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Endereço</span>
              <p className="text-xs text-slate-400 leading-normal">{data.tomador.endereco || "Não identificado"}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Col 2: Info Nota & Valores */}
      <div className="space-y-6">
        {/* Identificação da Nota */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <div className="flex items-center gap-2.5 pb-3 mb-2 border-b border-slate-800">
            <div className="p-2 rounded-lg bg-slate-800/80 border border-slate-700/50 text-indigo-400">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-semibold text-white text-sm">Identificação da NFS-e</h4>
              <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">Metadados Fiscais</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-y-3.5 gap-x-2">
            <div>
              <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Nota Nº</span>
              <span className="text-xs font-bold text-slate-100">{data.numero_nota || "Não localizado"}</span>
            </div>
            <div>
              <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Emissão</span>
              <span className="text-xs font-semibold text-slate-100">{data.data_emissao || "Não localizado"}</span>
            </div>
            <div className="col-span-2">
              <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Código de Verificação</span>
              <span className="text-xs font-mono font-medium text-slate-300 bg-slate-950 px-2 py-0.5 rounded border border-slate-800 block truncate">{data.codigo_verificacao || "Não localizado"}</span>
            </div>
            <div className="col-span-2">
              <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Município Emissor</span>
              <span className="text-xs font-semibold text-slate-300 flex items-center gap-1">
                <Landmark className="w-3.5 h-3.5 text-slate-400" />
                {data.municipio_emissor || "Não localizado"}
              </span>
            </div>
            <div>
              <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Item LC 116/03</span>
              <span className="text-xs font-bold text-indigo-300">{data.codigo_servico_nacional || "Não localizado"}</span>
            </div>
          </div>
        </div>

        {/* Resumo Financeiro & Risco */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <span className="text-xs font-medium text-slate-400">Valor Total dos Serviços:</span>
              <span className="text-sm font-semibold text-slate-100">{formatCurrency(data.valor_total)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white">Valor Líquido da Nota:</span>
              <span className="text-base font-bold text-indigo-400">{formatCurrency(data.valor_liquido)}</span>
            </div>
          </div>

          {/* Risco Jurídico */}
          <div className={`p-4 rounded-xl border ${getRiskColor(data.risco_juridico.nivel)} space-y-2`}>
            <div className="flex items-center gap-2">
              {data.risco_juridico.existe ? (
                <ShieldAlert className="w-4 h-4 shrink-0 text-red-400" />
              ) : (
                <BadgeCheck className="w-4 h-4 shrink-0 text-emerald-400" />
              )}
              <span className="text-[10px] font-bold uppercase tracking-wider">
                Risco Jurídico: {data.risco_juridico.nivel || "Nulo"}
              </span>
            </div>
            <p className="text-[11px] leading-relaxed font-medium">
              {data.risco_juridico.justificativa || "Não foram detectados riscos tributários nesta NFS-e."}
            </p>
          </div>
        </div>
      </div>

      {/* Descrição dos Serviços (Full width) */}
      <div className="xl:col-span-3 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-2">
        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Descrição dos Serviços Prestados</span>
        <p className="text-xs text-slate-300 leading-relaxed font-medium bg-slate-950 p-3.5 rounded-xl border border-slate-850 font-mono">
          {data.descricao_servico || "Nenhuma discriminação detalhada foi identificada no conteúdo da nota."}
        </p>
      </div>
    </div>
  );
}
