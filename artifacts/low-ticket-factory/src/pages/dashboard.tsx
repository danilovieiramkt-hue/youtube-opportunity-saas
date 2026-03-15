import { useState } from "react";
import { useLocation } from "wouter";
import { useAnalyzeVideo } from "@workspace/api-client-react";
import { ProtectedRoute } from "@/components/protected-route";
import { motion } from "framer-motion";
import { Youtube, Loader2, ArrowRight, Sparkles, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Dashboard() {
  const [url, setUrl] = useState("");
  const [, setLocation] = useLocation();
  const analyzeMutation = useAnalyzeVideo();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;

    analyzeMutation.mutate(
      { data: { videoUrl: url } },
      {
        onSuccess: (data) => {
          setLocation(`/analysis/${data.id}`);
        }
      }
    );
  };

  return (
    <ProtectedRoute>
      <div className="flex-1 flex flex-col items-center justify-center p-4 py-20 min-h-[calc(100vh-4rem)]">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-2xl"
        >
          <div className="text-center mb-10">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/20 to-blue-600/20 border border-white/10 mb-6 shadow-xl shadow-primary/10">
              <Youtube className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-4xl font-display font-bold text-white mb-4">Criar Novo Produto</h1>
            <p className="text-lg text-muted-foreground">
              Cole o link de um vídeo do YouTube com boa audiência no seu nicho. Nossa IA fará o resto.
            </p>
          </div>

          <div className="glass-card p-2 rounded-2xl md:rounded-full relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-primary to-blue-600 rounded-full blur opacity-20 group-hover:opacity-40 transition duration-500 hidden md:block"></div>
            <form onSubmit={handleSubmit} className="relative flex flex-col md:flex-row items-center bg-card rounded-xl md:rounded-full border border-white/5 overflow-hidden">
              <div className="flex-1 flex items-center px-6 py-4 md:py-2 w-full">
                <Youtube className="w-5 h-5 text-muted-foreground mr-3 shrink-0" />
                <input
                  type="url"
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="w-full bg-transparent border-none text-white placeholder:text-muted-foreground/50 focus:outline-none text-lg"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  disabled={analyzeMutation.isPending}
                  required
                />
              </div>
              
              <div className="p-2 w-full md:w-auto">
                <Button 
                  type="submit" 
                  disabled={analyzeMutation.isPending || !url}
                  className="w-full md:w-auto rounded-xl md:rounded-full px-8 py-6 md:py-4 bg-primary hover:bg-primary/90 text-white font-bold text-base shadow-[0_0_15px_rgba(124,58,237,0.3)] transition-all"
                >
                  {analyzeMutation.isPending ? (
                    <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Analisando...</>
                  ) : (
                    <><Sparkles className="w-5 h-5 mr-2" /> Extrair Ideias</>
                  )}
                </Button>
              </div>
            </form>
          </div>

          {analyzeMutation.isError && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mt-6 p-4 bg-destructive/10 border border-destructive/30 rounded-xl text-destructive flex items-start gap-3"
            >
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <p className="text-sm">
                {(analyzeMutation.error as any)?.message || "Erro ao analisar o vídeo. Verifique a URL e tente novamente."}
              </p>
            </motion.div>
          )}

          {analyzeMutation.isPending && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-12 space-y-6 text-center"
            >
              <div className="flex justify-center gap-2">
                <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: "0ms" }}></div>
                <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: "150ms" }}></div>
                <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: "300ms" }}></div>
              </div>
              <p className="text-muted-foreground animate-pulse text-sm">
                Baixando transcrição e lendo centenas de comentários...<br/>
                Isso pode levar de 30 a 60 segundos.
              </p>
            </motion.div>
          )}

          <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6 opacity-60">
            <div className="text-center">
              <h4 className="text-white font-bold mb-1">1. Análise</h4>
              <p className="text-xs text-muted-foreground">Extração de dores reais</p>
            </div>
            <div className="text-center">
              <h4 className="text-white font-bold mb-1">2. Ideação</h4>
              <p className="text-xs text-muted-foreground">10 produtos formatados</p>
            </div>
            <div className="text-center">
              <h4 className="text-white font-bold mb-1">3. Copy</h4>
              <p className="text-xs text-muted-foreground">Página de vendas pronta</p>
            </div>
          </div>
        </motion.div>
      </div>
    </ProtectedRoute>
  );
}
