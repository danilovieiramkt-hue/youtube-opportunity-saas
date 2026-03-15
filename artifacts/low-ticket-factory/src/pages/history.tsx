import { useGetAnalysisHistory } from "@workspace/api-client-react";
import { ProtectedRoute } from "@/components/protected-route";
import { Link } from "wouter";
import { Loader2, History as HistoryIcon, ArrowRight, Eye, Youtube, Calendar } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { motion } from "framer-motion";

export default function History() {
  const { data, isLoading } = useGetAnalysisHistory();

  if (isLoading) {
    return (
      <ProtectedRoute>
        <div className="flex-1 flex items-center justify-center min-h-[60vh]">
          <Loader2 className="w-10 h-10 text-primary animate-spin" />
        </div>
      </ProtectedRoute>
    );
  }

  const analyses = data?.analyses || [];

  return (
    <ProtectedRoute>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16">
        <div className="flex items-center gap-3 mb-10">
          <div className="w-12 h-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
            <HistoryIcon className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-display font-bold text-white">Histórico</h1>
            <p className="text-muted-foreground">Suas análises anteriores salvas.</p>
          </div>
        </div>

        {analyses.length === 0 ? (
          <div className="glass-card rounded-3xl p-12 text-center flex flex-col items-center">
            <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mb-6 border border-white/10">
              <Youtube className="w-10 h-10 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Nenhuma análise ainda</h3>
            <p className="text-muted-foreground mb-8 max-w-md">Você ainda não analisou nenhum vídeo. Vá para o dashboard para começar a extrair ideias de produtos.</p>
            <Link href="/dashboard" className="px-6 py-3 rounded-full bg-primary hover:bg-primary/90 text-white font-medium shadow-lg transition-colors">
              Nova Análise
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {analyses.map((analysis, i) => (
              <motion.div
                key={analysis.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Link href={`/analysis/${analysis.id}`}>
                  <div className="bg-card border border-white/5 hover:border-primary/30 rounded-2xl overflow-hidden shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group cursor-pointer h-full flex flex-col">
                    <div className="relative aspect-video">
                      <img 
                        src={analysis.videoInfo.thumbnailUrl} 
                        alt={analysis.videoInfo.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>
                      
                      {/* Potential Score Badge */}
                      <div className="absolute top-3 right-3 w-10 h-10 rounded-full bg-black/60 backdrop-blur-md border border-white/20 flex items-center justify-center">
                        <span className={`font-display font-black text-lg ${
                          analysis.potentialScore.grade === 'S' ? 'text-yellow-400' :
                          analysis.potentialScore.grade === 'A' ? 'text-green-400' :
                          analysis.potentialScore.grade === 'B' ? 'text-blue-400' : 'text-gray-400'
                        }`}>
                          {analysis.potentialScore.grade}
                        </span>
                      </div>
                      
                      <div className="absolute bottom-3 left-3 flex items-center gap-1.5 text-xs text-white/90 bg-black/40 backdrop-blur-md px-2 py-1 rounded border border-white/10">
                        <Eye className="w-3 h-3" /> {(analysis.videoInfo.viewCount / 1000).toFixed(0)}k views
                      </div>
                    </div>
                    
                    <div className="p-5 flex flex-col flex-1">
                      <h3 className="text-white font-bold mb-2 line-clamp-2 group-hover:text-primary transition-colors">
                        {analysis.videoInfo.title}
                      </h3>
                      <p className="text-sm text-muted-foreground mb-4 line-clamp-1">{analysis.videoInfo.channelName}</p>
                      
                      <div className="mt-auto pt-4 border-t border-white/5 flex items-center justify-between text-sm text-muted-foreground">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5" />
                          {format(new Date(analysis.createdAt), "dd MMM yyyy", { locale: ptBR })}
                        </div>
                        <div className="flex items-center text-primary opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all">
                          Ver Análise <ArrowRight className="w-4 h-4 ml-1" />
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
}
