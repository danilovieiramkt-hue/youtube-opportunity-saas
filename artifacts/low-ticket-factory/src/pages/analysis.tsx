import { useState } from "react";
import { useParams, Link } from "wouter";
import { useGetAnalysisById } from "@workspace/api-client-react";
import { ProtectedRoute } from "@/components/protected-route";
import { SalesPageModal } from "@/components/sales-page-modal";
import { Loader2, ArrowLeft, Youtube, Eye, ThumbsUp, MessageSquare, Calendar, Tag, Target, AlertTriangle, Sparkles, Zap, TrendingUp, ShieldCheck, Download } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { motion } from "framer-motion";

type ValidationLevel = "Low" | "Medium" | "High" | "Viral";

export default function AnalysisResult() {
  const { id } = useParams();
  const analysisId = parseInt(id || "0", 10);
  const { data: analysis, isLoading, isError } = useGetAnalysisById(analysisId);

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedProductIndex, setSelectedProductIndex] = useState<number | null>(null);
  const [isPdfLoading, setIsPdfLoading] = useState(false);

  const openSalesPage = (index: number) => {
    setSelectedProductIndex(index);
    setModalOpen(true);
  };

  const downloadPDF = async () => {
    setIsPdfLoading(true);
    try {
      const response = await fetch(`/api/analyses/${analysisId}/export-pdf`, {
        method: "GET",
      });

      if (!response.ok) {
        throw new Error("Erro ao baixar PDF");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      const fileName = analysis?.videoInfo.title
        ? `analise-${analysis.videoInfo.title.replace(/[^a-z0-9]/gi, "-").toLowerCase()}-${analysisId}.pdf`
        : `analise-${analysisId}.pdf`;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error("Erro ao baixar PDF:", error);
      alert("Erro ao gerar PDF. Tente novamente.");
    } finally {
      setIsPdfLoading(false);
    }
  };

  const getScoreColor = (grade: string) => {
    switch (grade) {
      case 'S': return 'from-yellow-400 to-amber-600 text-yellow-950 border-yellow-500/50 shadow-[0_0_20px_rgba(250,204,21,0.3)]';
      case 'A': return 'from-green-400 to-emerald-600 text-emerald-950 border-green-500/50 shadow-[0_0_15px_rgba(74,222,128,0.2)]';
      case 'B': return 'from-blue-400 to-indigo-600 text-blue-950 border-blue-500/50';
      case 'C': return 'from-gray-400 to-slate-600 text-gray-950 border-gray-500/50';
      default: return 'from-primary to-blue-600 text-white border-primary/50';
    }
  };

  const getValidationConfig = (level: ValidationLevel) => {
    switch (level) {
      case "Viral":
        return {
          icon: <Zap className="w-4 h-4" />,
          bg: "bg-yellow-500/10 border-yellow-500/30",
          text: "text-yellow-400",
          badge: "bg-yellow-500/20 text-yellow-300",
          bar: "bg-yellow-500",
          barWidth: "w-full",
        };
      case "High":
        return {
          icon: <TrendingUp className="w-4 h-4" />,
          bg: "bg-green-500/10 border-green-500/30",
          text: "text-green-400",
          badge: "bg-green-500/20 text-green-300",
          bar: "bg-green-500",
          barWidth: "w-3/4",
        };
      case "Medium":
        return {
          icon: <ShieldCheck className="w-4 h-4" />,
          bg: "bg-blue-500/10 border-blue-500/30",
          text: "text-blue-400",
          badge: "bg-blue-500/20 text-blue-300",
          bar: "bg-blue-500",
          barWidth: "w-1/2",
        };
      default:
        return {
          icon: <AlertTriangle className="w-4 h-4" />,
          bg: "bg-orange-500/10 border-orange-500/30",
          text: "text-orange-400",
          badge: "bg-orange-500/20 text-orange-300",
          bar: "bg-orange-500",
          barWidth: "w-1/4",
        };
    }
  };

  if (isLoading) {
    return (
      <ProtectedRoute>
        <div className="flex-1 flex flex-col items-center justify-center min-h-[60vh]">
          <Loader2 className="w-12 h-12 text-primary animate-spin mb-4" />
          <p className="text-muted-foreground animate-pulse font-medium">Carregando análise...</p>
        </div>
      </ProtectedRoute>
    );
  }

  if (isError || !analysis) {
    return (
      <ProtectedRoute>
        <div className="flex-1 flex flex-col items-center justify-center min-h-[60vh] text-center p-4">
          <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mb-4">
            <AlertTriangle className="w-8 h-8 text-destructive" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Análise não encontrada</h2>
          <p className="text-muted-foreground mb-6">Não conseguimos encontrar os dados desta análise.</p>
          <Link href="/dashboard" className="px-6 py-2 rounded-full bg-primary text-white font-medium hover:bg-primary/90 transition-colors">
            Voltar ao Dashboard
          </Link>
        </div>
      </ProtectedRoute>
    );
  }

  const { videoInfo, potentialScore, productIdeas } = analysis;
  const validationScore = (analysis as any).validationScore as { level: ValidationLevel; label: string; description: string; viewCount: number } | undefined;
  const copyTriggers = (analysis as any).copyTriggers as string[] | undefined;
  const validationConfig = validationScore ? getValidationConfig(validationScore.level) : null;

  return (
    <ProtectedRoute>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <Link href="/dashboard" className="inline-flex items-center text-muted-foreground hover:text-white transition-colors mb-8 group">
          <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
          Nova Análise
        </Link>

        {/* Video Info Header */}
        <div className="glass-card rounded-3xl p-6 md:p-8 mb-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 blur-[80px] rounded-full mix-blend-screen pointer-events-none"></div>
          
          <div className="flex flex-col md:flex-row gap-8 relative z-10">
            <div className="w-full md:w-1/3 aspect-video rounded-2xl overflow-hidden border border-white/10 shadow-2xl relative group">
              <img src={videoInfo.thumbnailUrl} alt={videoInfo.title} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <a href={`https://youtube.com/watch?v=${videoInfo.videoId}`} target="_blank" rel="noopener noreferrer" className="w-12 h-12 rounded-full bg-red-600 flex items-center justify-center text-white hover:scale-110 transition-transform">
                  <Youtube className="w-6 h-6" />
                </a>
              </div>
            </div>

            <div className="flex-1 flex flex-col justify-between">
              <div>
                <h1 className="text-2xl md:text-3xl font-display font-bold text-white leading-tight mb-2 line-clamp-2">
                  {videoInfo.title}
                </h1>
                <p className="text-lg text-muted-foreground mb-6 font-medium">{videoInfo.channelName}</p>
                
                <div className="flex flex-wrap gap-4 mb-6">
                  <div className="flex items-center gap-1.5 text-sm text-gray-300 bg-white/5 px-3 py-1.5 rounded-lg border border-white/5">
                    <Eye className="w-4 h-4 text-primary" /> {videoInfo.viewCount.toLocaleString('pt-BR')} views
                  </div>
                  <div className="flex items-center gap-1.5 text-sm text-gray-300 bg-white/5 px-3 py-1.5 rounded-lg border border-white/5">
                    <ThumbsUp className="w-4 h-4 text-blue-400" /> {videoInfo.likeCount.toLocaleString('pt-BR')}
                  </div>
                  <div className="flex items-center gap-1.5 text-sm text-gray-300 bg-white/5 px-3 py-1.5 rounded-lg border border-white/5">
                    <MessageSquare className="w-4 h-4 text-green-400" /> {videoInfo.commentCount.toLocaleString('pt-BR')}
                  </div>
                  <div className="flex items-center gap-1.5 text-sm text-gray-300 bg-white/5 px-3 py-1.5 rounded-lg border border-white/5">
                    <Calendar className="w-4 h-4 text-orange-400" /> {format(new Date(videoInfo.publishedAt), "dd 'de' MMM, yyyy", { locale: ptBR })}
                  </div>
                </div>
              </div>

              {/* Score Badges Row */}
              <div className="flex flex-wrap gap-4 mt-auto">
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider font-bold mb-2">Potencial de Vendas</p>
                  <div className={`inline-flex items-center gap-4 px-5 py-3 rounded-2xl bg-gradient-to-r ${getScoreColor(potentialScore.grade)}`}>
                    <div className="text-3xl font-black font-display drop-shadow-md">{potentialScore.grade}</div>
                    <div className="border-l border-current/20 pl-4">
                      <div className="font-bold text-sm tracking-tight">{potentialScore.label}</div>
                      <div className="text-xs opacity-90 font-medium">{potentialScore.reason}</div>
                    </div>
                  </div>
                </div>

                {validationScore && validationConfig && (
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider font-bold mb-2">Validação de Mercado</p>
                    <div className={`inline-flex items-center gap-3 px-4 py-3 rounded-2xl border ${validationConfig.bg}`}>
                      <span className={validationConfig.text}>{validationConfig.icon}</span>
                      <div>
                        <div className={`font-bold text-sm ${validationConfig.text}`}>{validationScore.label}</div>
                        <div className="flex items-center gap-2 mt-1">
                          <div className="w-20 h-1.5 bg-white/10 rounded-full overflow-hidden">
                            <div className={`h-full rounded-full ${validationConfig.bar} ${validationConfig.barWidth}`}></div>
                          </div>
                          <span className="text-xs text-muted-foreground">{validationScore.level}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Copy Triggers */}
        {copyTriggers && copyTriggers.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-primary/5 border border-primary/20 rounded-2xl px-6 py-4 mb-8 flex flex-wrap items-center gap-3"
          >
            <div className="flex items-center gap-2 text-primary font-bold text-sm shrink-0">
              <Sparkles className="w-4 h-4" />
              Gatilhos de Copy Detectados:
            </div>
            {copyTriggers.map((trigger) => (
              <span
                key={trigger}
                className="px-3 py-1 rounded-full bg-primary/15 text-primary text-xs font-semibold border border-primary/25"
              >
                {trigger}
              </span>
            ))}
            <p className="text-xs text-muted-foreground ml-auto hidden md:block">
              Extraídos do título · já validados pelo mercado
            </p>
          </motion.div>
        )}

        {/* Export PDF Section */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-primary/10 to-transparent border border-primary/30 rounded-2xl px-6 py-4 mb-8 flex items-center justify-between"
        >
          <div>
            <h3 className="text-white font-bold text-sm">Exportar Análise Completa</h3>
            <p className="text-xs text-muted-foreground mt-1">Baixe um relatório em PDF com todos os detalhes da análise, ideias de produtos e roteiro de vendas.</p>
          </div>
          <button
            onClick={downloadPDF}
            disabled={isPdfLoading}
            className="ml-4 flex items-center gap-2 px-4 py-2 rounded-lg bg-primary hover:bg-primary/90 text-white font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            {isPdfLoading ? "Gerando..." : "Baixar PDF"}
          </button>
        </motion.div>

        {/* Products Grid */}
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h2 className="text-3xl font-display font-bold text-white mb-2 flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-primary" /> Ideias de Produto
            </h2>
            <p className="text-muted-foreground">10 infoprodutos low-ticket extraídos das dores reais desta audiência.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {productIdeas.map((product, index) => (
            <motion.div 
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="bg-card border border-white/5 hover:border-primary/30 rounded-2xl p-6 flex flex-col shadow-lg hover:shadow-xl hover:shadow-primary/5 transition-all duration-300 group"
            >
              <div className="flex justify-between items-start mb-4">
                <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-white/5 text-xs font-medium text-gray-300 border border-white/10">
                  <Tag className="w-3 h-3 mr-1.5" /> {product.format}
                </span>
                <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-green-500/10 text-green-400 text-xs font-bold border border-green-500/20">
                  {product.priceRange}
                </span>
              </div>
              
              <h3 className="text-xl font-bold text-white mb-3 group-hover:text-primary transition-colors line-clamp-2">
                {product.title}
              </h3>
              
              <p className="text-sm text-muted-foreground mb-6 line-clamp-3 flex-1">
                {product.description}
              </p>
              
              <div className="space-y-3 mb-6 bg-background/50 rounded-xl p-4 border border-white/5">
                <div>
                  <p className="text-xs text-muted-foreground uppercase font-bold mb-1 flex items-center gap-1.5">
                    <Target className="w-3 h-3 text-blue-400" /> Público
                  </p>
                  <p className="text-sm text-gray-200 line-clamp-1">{product.targetAudience}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase font-bold mb-1 flex items-center gap-1.5">
                    <AlertTriangle className="w-3 h-3 text-red-400" /> Resolve
                  </p>
                  <p className="text-sm text-gray-200 line-clamp-2">{product.painPoint}</p>
                </div>
              </div>

              <button 
                onClick={() => openSalesPage(index)}
                className="w-full py-3 rounded-xl bg-white/5 hover:bg-primary text-white font-medium border border-white/10 hover:border-primary transition-all duration-300 group-hover:shadow-[0_0_20px_rgba(124,58,237,0.2)]"
              >
                Gerar Página de Vendas
              </button>
            </motion.div>
          ))}
        </div>
      </div>

      <SalesPageModal 
        analysisId={analysisId}
        productIndex={selectedProductIndex}
        productTitle={selectedProductIndex !== null ? productIdeas[selectedProductIndex].title : ""}
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
      />
    </ProtectedRoute>
  );
}
