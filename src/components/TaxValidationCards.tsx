import React from "react";
import { ValidacaoInss, ValidacaoFederais } from "../types";
import { ShieldAlert, CheckCircle2, Calculator, Info, Landmark } from "lucide-react";

interface TaxValidationCardsProps {
  inss: ValidacaoInss;
  federais: ValidacaoFederais;
}

export default function TaxValidationCards({ inss, federais }: TaxValidationCardsProps) {
  const formatCurrency = (val: number | null) => {
    if (val === null || val === undefined) return "R$ 0,00";
    return val.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  };

  const formatPercentage = (val: number | null) => {
    if (val === null || val === undefined) return "0%";
    return `${val}%`;
  };

  return (
    <div id="tax-validation-cards" className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* INSS Auditing Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col">
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-slate-800/80 border border-slate-700/50 text-indigo-400">
              <Landmark className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-semibold text-white text-sm">Auditoria Previdenciária (INSS)</h4>
              <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">Instrução Normativa RFB 2.110/2022</p>
            </div>
          </div>

          <span
            className={`text-xs px-2.5 py-1 rounded-full font-semibold flex items-center gap-1.5 border ${
              inss.inconsistencia_detectada
                ? "bg-red-500/10 text-red-400 border-red-500/30"
                : "bg-emerald-500/10 text-emerald-450 border-emerald-500/30"
            }`}
          >
            {inss.inconsistencia_detectada ? (
              <>
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>Inconsistente</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Conforme</span>
              </>
            )}
          </span>
        </div>

        {/* Math Summary */}
        <div className="grid grid-cols-3 gap-3 mb-6 bg-slate-950 p-4 rounded-xl border border-slate-850">
          <div>
            <span className="block text-[9px] font-bold text-slate-500 uppercase tracking-wider">Retenção INSS</span>
            <span className="text-xs font-bold text-slate-100 font-mono">{formatCurrency(inss.retencao_inss)}</span>
          </div>
          <div>
            <span className="block text-[9px] font-bold text-slate-500 uppercase tracking-wider">Alíquota</span>
            <span className="text-xs font-semibold text-slate-100 font-mono">{formatPercentage(inss.aliquota_inss)}</span>
          </div>
          <div>
            <span className="block text-[9px] font-bold text-slate-500 uppercase tracking-wider">Base de Cálculo</span>
            <span className="text-xs font-semibold text-slate-100 font-mono">{formatCurrency(inss.base_calculo_inss)}</span>
          </div>
        </div>

        {/* Warning Indicator */}
        {inss.inconsistencia_detectada && (
          <div className="p-3.5 bg-red-500/10 border border-red-500/20 text-red-200 rounded-xl mb-4 flex items-start gap-2.5">
            <ShieldAlert className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <h5 className="text-xs font-bold text-white">Divergência Tributária Detectada</h5>
              <p className="text-[11px] leading-relaxed text-slate-300">
                As retenções de INSS informadas divergem das obrigações da IN RFB 2.110/2022. Verifique a incidência sobre cessão de mão de obra.
              </p>
            </div>
          </div>
        )}

        {/* Legal Justification */}
        <div className="flex-1 space-y-2">
          <div className="flex items-center gap-1.5 text-slate-400">
            <Info className="w-3.5 h-3.5 shrink-0 text-indigo-400" />
            <span className="text-[10px] font-bold uppercase tracking-wider">Fundamentação e Parecer Fiscal</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed font-medium bg-indigo-950/40 p-3.5 rounded-xl border border-indigo-900/10">
            {inss.justificativa_legal || "Nenhuma justificativa fornecida pelo microsserviço."}
          </p>
        </div>
      </div>

      {/* Federal Taxes Auditing Card (IRRF & CSRF) */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col">
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-slate-800/80 border border-slate-700/50 text-indigo-400">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-semibold text-white text-sm">Auditoria Federal (IRRF / CSRF)</h4>
              <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">Lei 10.833/03, Lei 9.430/96 e RIR/2018</p>
            </div>
          </div>

          <span
            className={`text-xs px-2.5 py-1 rounded-full font-semibold flex items-center gap-1.5 border ${
              federais.inconsistencia_detectada
                ? "bg-red-500/10 text-red-400 border-red-500/30"
                : "bg-emerald-500/10 text-emerald-450 border-emerald-500/30"
            }`}
          >
            {federais.inconsistencia_detectada ? (
              <>
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>Inconsistente</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Conforme</span>
              </>
            )}
          </span>
        </div>

        {/* Dispensa indicator */}
        <div className="flex items-center justify-between px-3.5 py-2 bg-slate-950 border border-slate-850 rounded-xl mb-4 text-xs font-semibold text-slate-300">
          <span>Dispensa de Retenções Ativa?</span>
          <span
            className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
              federais.dispensa_por_limite_ou_simples
                ? "bg-amber-500/15 text-amber-300 border border-amber-500/20"
                : "bg-slate-800 text-slate-400 border border-slate-700/50"
            }`}
          >
            {federais.dispensa_por_limite_ou_simples ? "Sim (Isento/Limite)" : "Não"}
          </span>
        </div>

        {/* Federal Breakdown Grid */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          {/* IRRF */}
          <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-850 space-y-2">
            <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Retenção de IRRF</span>
            <div className="flex items-baseline justify-between">
              <span className="text-xs font-bold text-slate-100 font-mono">{formatCurrency(federais.retencao_irrf)}</span>
              <span className="text-[10px] font-semibold text-slate-400 font-mono">Aliq: {formatPercentage(federais.aliquota_irrf)}</span>
            </div>
          </div>

          {/* CSRF */}
          <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-850 space-y-2">
            <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Retenção de CSRF</span>
            <div className="flex items-baseline justify-between">
              <span className="text-xs font-bold text-slate-100 font-mono">{formatCurrency(federais.retencao_csrf)}</span>
              <span className="text-[10px] font-semibold text-slate-400 font-mono">Aliq: {formatPercentage(federais.aliquota_csrf)}</span>
            </div>
          </div>
        </div>

        {/* Warning Indicator */}
        {federais.inconsistencia_detectada && (
          <div className="p-3.5 bg-red-500/10 border border-red-500/20 text-red-200 rounded-xl mb-4 flex items-start gap-2.5">
            <ShieldAlert className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <h5 className="text-xs font-bold text-white">Inconsistência Federal Encontrada</h5>
              <p className="text-[11px] leading-relaxed text-slate-300">
                As retenções de IRRF e/ou CSRF (PIS, COFINS, CSLL) divergem das regras de dispensa (limite de R$ 10) ou do regime tributário do prestador.
              </p>
            </div>
          </div>
        )}

        {/* Legal Justification */}
        <div className="flex-1 space-y-2">
          <div className="flex items-center gap-1.5 text-slate-400">
            <Info className="w-3.5 h-3.5 shrink-0 text-blue-400" />
            <span className="text-[10px] font-bold uppercase tracking-wider">Fundamentação e Parecer Fiscal</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed font-medium bg-slate-950/40 p-3.5 rounded-xl border border-blue-900/10">
            {federais.justificativa_legal || "Nenhuma justificativa fornecida pelo microsserviço."}
          </p>
        </div>
      </div>
    </div>
  );
}
