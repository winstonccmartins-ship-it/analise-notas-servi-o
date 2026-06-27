import React, { useState, useRef } from "react";
import { UploadCloud, FileText, Image as ImageIcon, X, ArrowRight, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface ImageData {
  mimeType: string;
  data: string; // Base64
  preview: string; // Base64 Data URL for <img>
  name: string;
}

interface NfseFormProps {
  inputText: string;
  onTextChange: (text: string) => void;
  onAnalyze: (text: string, image: { mimeType: string; data: string } | null) => void;
  isLoading: boolean;
}

export default function NfseForm({ inputText, onTextChange, onAnalyze, isLoading }: NfseFormProps) {
  const [image, setImage] = useState<ImageData | null>(null);
  const [isDragActive, setIsDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const processFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      alert("Por favor, selecione um arquivo de imagem (PNG, JPG, JPEG) para processamento.");
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      const base64Data = result.split(",")[1];
      setImage({
        mimeType: file.type,
        data: base64Data,
        preview: result,
        name: file.name,
      });
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const removeImage = () => {
    setImage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() && !image) {
      alert("Por favor, digite o texto da NFS-e ou envie uma imagem da nota fiscal.");
      return;
    }
    onAnalyze(
      inputText,
      image ? { mimeType: image.mimeType, data: image.data } : null
    );
  };

  return (
    <form id="nfse-audit-form" onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Drag and Drop Zone */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Imagem da NFS-e (Opcional)
          </label>
          <div
            id="dropzone"
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`relative h-64 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center p-6 text-center cursor-pointer transition-all duration-300 ${
              isDragActive
                ? "border-indigo-500 bg-slate-900/80 scale-[0.99]"
                : image
                ? "border-slate-800 bg-slate-900/40 hover:border-slate-700"
                : "border-slate-800 bg-slate-900/20 hover:border-slate-700 hover:bg-slate-900/40"
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />

            <AnimatePresence mode="wait">
              {image ? (
                <motion.div
                  key="preview"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="absolute inset-0 p-4 flex flex-col"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="relative flex-1 rounded-xl overflow-hidden border border-slate-850 bg-slate-950 group">
                    <img
                      src={image.preview}
                      alt="NFS-e Preview"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain"
                    />
                    <div className="absolute inset-0 bg-black/55 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <p className="text-white text-xs font-semibold">Visualização da Nota</p>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <div className="flex items-center gap-2 min-w-0">
                      <ImageIcon className="w-4 h-4 text-slate-400 shrink-0" />
                      <span className="text-xs text-slate-300 truncate font-mono max-w-[200px]">
                        {image.name}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={removeImage}
                      className="p-1.5 rounded-full hover:bg-slate-800 text-slate-400 hover:text-red-400 transition-colors cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="prompt"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="space-y-4 flex flex-col items-center"
                >
                  <div className="p-4 rounded-full bg-slate-800/80 border border-slate-700/50 shadow-sm text-slate-300">
                    <UploadCloud className="w-8 h-8 text-indigo-400" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-slate-200">
                      Arraste a imagem da nota fiscal aqui
                    </p>
                    <p className="text-xs text-slate-400">
                      ou clique para navegar nos seus arquivos
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-1.5 bg-slate-800 border border-slate-700/50 text-slate-400 px-3 py-1 rounded-md text-[10px] font-bold tracking-wide uppercase">
                    PNG, JPG ou JPEG
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Text Area Input */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Texto Copiado da NFS-e / Dados Adicionais
          </label>
          <div className="relative">
            <textarea
              id="nfse-textarea"
              value={inputText}
              onChange={(e) => onTextChange(e.target.value)}
              placeholder="Cole aqui o texto copiado da NFS-e (dados do prestador, descrição dos serviços, valores tributários e retenções) para que o microsserviço faça a auditoria..."
              className="w-full h-64 p-4 rounded-2xl border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50 focus:outline-none resize-none text-xs font-mono leading-relaxed bg-slate-900/30 text-slate-300 placeholder-slate-500 shadow-inner"
            />
            {inputText && (
              <button
                type="button"
                onClick={() => onTextChange("")}
                className="absolute top-3 right-3 p-1.5 rounded-full bg-slate-800 border border-slate-700/50 text-slate-400 hover:text-slate-200 hover:bg-slate-700/50 transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Submit Button */}
      <div className="flex justify-end pt-2">
        <button
          type="submit"
          id="btn-analyze-invoice"
          disabled={isLoading || (!inputText.trim() && !image)}
          className={`px-8 py-4 rounded-xl font-bold text-xs uppercase tracking-wider transition-all duration-200 shadow-lg flex items-center gap-2.5 outline-none cursor-pointer ${
            isLoading
              ? "bg-slate-900 text-slate-500 border border-slate-800 cursor-not-allowed shadow-none"
              : !inputText.trim() && !image
              ? "bg-slate-900 text-slate-500 border border-slate-800 cursor-not-allowed shadow-none"
              : "bg-indigo-600 text-white hover:bg-indigo-500 hover:shadow-indigo-500/20 shadow-indigo-600/10 hover:-translate-y-[1px]"
          }`}
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-slate-500" />
              <span>Processando...</span>
            </>
          ) : (
            <>
              <span>Analisar e Validar NFS-e</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
