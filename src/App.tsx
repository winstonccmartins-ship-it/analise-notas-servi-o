import React, { useState, useEffect } from "react";
import { samples, SampleNfse } from "./data/samples";
import { NfseAnalysisResponse } from "./types";
import SampleSelector from "./components/SampleSelector";
import NfseForm from "./components/NfseForm";
import NfseResultCard from "./components/NfseResultCard";
import TaxValidationCards from "./components/TaxValidationCards";
import RawJsonOutput from "./components/RawJsonOutput";
import {
  FileText,
  FileJson,
  ShieldAlert,
  Loader2,
  Calendar,
  Layers,
  HelpCircle,
  Database,
  ExternalLink,
  ChevronRight,
  TrendingDown,
  Lock
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

// Slide-by messages shown during tax analysis
const LOADING_MESSAGES = [
  "Lendo estrutura do documento e realizando OCR...",
  "Identificando Prestador, Tomador e Município Emissor...",
  "Avaliando enquadramento no Simples Nacional (LC 123/06)...",
  "Analisando códigos de serviços da Lei Complementar 116/03...",
  "Calculando limites de retenção na fonte de IRRF (Art. 67 da Lei 9.430/96)...",
  "Auditando retenções de CSRF (PIS, COFINS, CSLL - Lei 10.833/03)...",
  "Analisando cessão de mão de obra e INSS (IN RFB 2.110/22)...",
  "Avaliando riscos de autuação tributária e responsabilidade solidária..."
];

export default function App() {
  const [inputText, setInputText] = useState<string>(samples[0].text);
  const [selectedSampleId, setSelectedSampleId] = useState<string | null>(samples[0].id);
  const [result, setResult] = useState<NfseAnalysisResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [loadingMsgIdx, setLoadingMsgIdx] = useState(0);
  const [activeView, setActiveView] = useState<"visual" | "json">("visual");

  // Cycle through loading messages
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isLoading) {
      setLoadingMsgIdx(0);
      interval = setInterval(() => {
        setLoadingMsgIdx((prev) => (prev + 1) % LOADING_MESSAGES.length);
      }, 2500);
    }
    return () => clearInterval(interval);
  }, [isLoading]);

  const handleSelectSample = (sample: SampleNfse) => {
    setSelectedSampleId(sample.id);
    setInputText(sample.text);
    setResult(null);
    setErrorMessage(null);
  };

  const handleAnalyze = async (
    text: string,
    image: { mimeType: string; data: string } | null
  ) => {
    setIsLoading(true);
    setErrorMessage(null);
    setResult(null);
    try {
      const response = await fetch("/api/analyze-invoice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, image }),
      });

      if (!response.ok) {
        const errBody = await response.json().catch(() => ({}));
        throw new Error(errBody.error || errBody.details || `Erro do servidor: ${response.status}`);
      }

      const data = await response.json();
      setResult(data);
    } catch (err: any) {
      console.error("Erro na análise da nota fiscal:", err);
      setErrorMessage(
        err.message ||
          "Não foi possível conectar ao microsserviço fiscal. Verifique se o servidor está ativo."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans antialiased selection:bg-indigo-600 selection:text-white">
      {/* Upper Status / Header bar */}
      <header className="border-b border-slate-800 bg-slate-900/50 sticky top-0 z-40 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-bold text-white text-sm sm:text-base tracking-tight leading-none">
                  NFS-e Analytical Engine
                </h1>
                <span className="text-[9px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
                  API ATIVA
                </span>
              </div>
              <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                v2.4.0 | backend-microservice-node Conforme IN RFB 2.110/22
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs font-semibold text-slate-400">
            <div className="hidden sm:flex items-center gap-1.5 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg">
              <Calendar className="w-3.5 h-3.5 text-indigo-400" />
              <span>Análise: 27/06/2026</span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-500 hover:text-slate-400 cursor-pointer">
              <Lock className="w-3.5 h-3.5" />
              <span className="hidden md:inline">SSL Secured</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Intro / Legal Overview Header */}
        <section className="space-y-3">
          <div className="max-w-3xl space-y-1">
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
              Análise Fiscal e Auditoria de NFS-e
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              Sistema analítico especializado para validação de retenções de impostos municipais e
              federais na fonte. Audite Notas Fiscais de Serviço (NFS-e) de forma automatizada com
              base na legislação previdenciária e federal (IN RFB 2.110/2022, Lei 10.833/2003, Lei 9.430/1996 e RIR/2018).
            </p>
          </div>
        </section>

        {/* Input Workspace Panel */}
        <section className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-8">
          {/* Sample scenario Selector */}
          <SampleSelector
            onSelectSample={handleSelectSample}
            selectedSampleId={selectedSampleId}
          />

          <div className="border-t border-slate-800 pt-8">
            <div className="flex items-center gap-2 mb-4">
              <div className="h-2 w-2 rounded-full bg-indigo-500 shadow-lg shadow-indigo-500/50"></div>
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Área de Entrada do Documento Fiscal
              </h3>
            </div>
            <NfseForm
              inputText={inputText}
              onTextChange={(val) => {
                setInputText(val);
                setSelectedSampleId(null);
              }}
              onAnalyze={handleAnalyze}
              isLoading={isLoading}
            />
          </div>
        </section>

        {/* Output Workspace Section */}
        <section id="output-workspace" className="space-y-6">
          <AnimatePresence mode="wait">
            {/* 1. Loading State */}
            {isLoading && (
              <motion.div
                key="loading-panel"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl flex flex-col items-center justify-center text-center py-16 space-y-6"
              >
                <div className="relative">
                  <div className="w-16 h-16 rounded-full border-4 border-slate-800 border-t-indigo-500 animate-spin"></div>
                  <Loader2 className="w-6 h-6 text-indigo-400 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" />
                </div>
                <div className="space-y-2 max-w-md">
                  <h4 className="text-sm font-bold text-white">Executando Auditoria Fiscal</h4>
                  <p className="text-xs text-slate-400 font-mono italic h-10 flex items-center justify-center">
                    "{LOADING_MESSAGES[loadingMsgIdx]}"
                  </p>
                </div>
              </motion.div>
            )}

            {/* 2. Error State */}
            {errorMessage && !isLoading && (
              <motion.div
                key="error-panel"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-red-500/5 border border-red-500/25 rounded-3xl p-6 shadow-xl flex items-start gap-4"
              >
                <div className="p-3 bg-red-500/10 text-red-400 rounded-xl border border-red-500/20">
                  <ShieldAlert className="w-6 h-6" />
                </div>
                <div className="space-y-2">
                  <h4 className="font-bold text-red-400 text-sm">Falha na Resposta do Microsserviço</h4>
                  <p className="text-xs text-red-300 leading-relaxed font-mono bg-slate-950 p-3 rounded-lg border border-red-500/10">
                    {errorMessage}
                  </p>
                  <p className="text-[11px] text-red-400/80 font-medium">
                    Sugestão: Verifique se sua chave de API (GEMINI_API_KEY) está configurada corretamente no painel de segredos ou tente novamente mais tarde.
                  </p>
                </div>
              </motion.div>
            )}

            {/* 3. Empty/Placeholder State */}
            {!result && !isLoading && !errorMessage && (
              <motion.div
                key="empty-panel"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-slate-900/30 border border-slate-850 border-dashed rounded-3xl p-8 text-center py-16 flex flex-col items-center justify-center space-y-4"
              >
                <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 text-slate-500 shadow-lg">
                  <FileText className="w-8 h-8 text-indigo-400" />
                </div>
                <div className="space-y-1 max-w-sm">
                  <p className="text-sm font-semibold text-slate-300">Aguardando Envio de Documento</p>
                  <p className="text-xs text-slate-500 leading-normal">
                    Selecione um dos modelos de cenário fiscal acima ou faça o upload de uma NFS-e para analisar as retenções e extrair o payload JSON.
                  </p>
                </div>
              </motion.div>
            )}

            {/* 4. Results Workspace */}
            {result && !isLoading && !errorMessage && (
              <motion.div
                key="results-panel"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="space-y-6"
              >
                {/* Control bar / Tabs for output */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-2">
                    <div className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse"></div>
                    <h3 className="font-bold text-white text-base">Relatório de Auditoria Gerado</h3>
                  </div>

                  {/* Toggle buttons */}
                  <div className="inline-flex bg-slate-950 p-1 rounded-xl border border-slate-850">
                    <button
                      type="button"
                      onClick={() => setActiveView("visual")}
                      className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all outline-none cursor-pointer ${
                        activeView === "visual"
                          ? "bg-slate-800 text-white shadow-sm shadow-indigo-950/40"
                          : "text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      <Layers className="w-3.5 h-3.5" />
                      <span>Painel Visual</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveView("json")}
                      className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all outline-none cursor-pointer ${
                        activeView === "json"
                          ? "bg-slate-800 text-white shadow-sm shadow-indigo-950/40"
                          : "text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      <FileJson className="w-3.5 h-3.5" />
                      <span>Payload JSON</span>
                    </button>
                  </div>
                </div>

                <AnimatePresence mode="wait">
                  {activeView === "visual" ? (
                    <motion.div
                      key="visual-view"
                      initial={{ opacity: 0, scale: 0.99 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.99 }}
                      transition={{ duration: 0.15 }}
                      className="space-y-8"
                    >
                      {/* Extracted general data & risk */}
                      <NfseResultCard data={result.analise_cadastral_e_extracao} />

                      {/* Tax analysis details */}
                      <TaxValidationCards
                        inss={result.validacao_inss}
                        federais={result.validacao_federais}
                      />
                    </motion.div>
                  ) : (
                    <motion.div
                      key="json-view"
                      initial={{ opacity: 0, scale: 0.99 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.99 }}
                      transition={{ duration: 0.15 }}
                    >
                      {/* Strictly formatted three JSON structures */}
                      <RawJsonOutput data={result} />
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        {/* Legal Disclaimer / Footer */}
        <footer className="border-t border-slate-850 pt-8 pb-16 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs text-slate-500">
          <div className="space-y-1">
            <p className="font-semibold text-slate-400">Jurisprudência de Apoio Integrada</p>
            <p className="leading-relaxed max-w-xl">
              Instrução Normativa RFB nº 2.110/2022, Lei nº 9.430/1996, Regulamento do Imposto de Renda
              (RIR/2018) e Lei nº 10.833/2003. Os pareceres e validações emitidos baseiam-se nos
              padrões regulatórios fiscais federais vigentes para prestação de serviços no Brasil.
            </p>
          </div>
          <div className="flex flex-col items-start md:items-end gap-1">
            <span className="font-semibold text-slate-400 uppercase tracking-wider text-[10px]">
              Análise Fiscal de Notas Fiscais
            </span>
            <span className="font-mono text-[10px]">Padrão Brasileiro de Retenções</span>
          </div>
        </footer>
      </main>
    </div>
  );
}
