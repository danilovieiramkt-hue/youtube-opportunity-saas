import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useGenerateSalesPage } from "@workspace/api-client-react";
import { Loader2, Copy, CheckCircle2, AlertCircle, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface SalesPageModalProps {
  analysisId: number;
  productIndex: number | null;
  productTitle?: string;
  isOpen: boolean;
  onClose: () => void;
}

export function SalesPageModal({ analysisId, productIndex, productTitle, isOpen, onClose }: SalesPageModalProps) {
  const [copied, setCopied] = useState(false);
  const generateMutation = useGenerateSalesPage();

  useEffect(() => {
    if (isOpen && productIndex !== null && !generateMutation.data && !generateMutation.isPending && !generateMutation.isError) {
      generateMutation.mutate({
        id: analysisId,
        data: { productIndex }
      });
    }
  }, [isOpen, analysisId, productIndex]);

  const handleCopy = () => {
    if (!generateMutation.data?.salesPage) return;
    
    const { salesPage } = generateMutation.data;
    const content = `
${salesPage.headline}
${salesPage.subheadline}

${salesPage.sections.hero}

PROBLEMA:
${salesPage.sections.problem}

A SOLUÇÃO:
${salesPage.sections.solution}

BENEFÍCIOS:
${salesPage.benefits.map(b => `- ${b}`).join('\n')}

O QUE VOCÊ VAI RECEBER:
${salesPage.valueBullets.map(b => `${b}`).join('\n')}
${salesPage.sections.productContent}

A OFERTA:
${salesPage.sections.offer}

GARANTIA:
${salesPage.sections.guarantee}

${salesPage.sections.callToAction}
    `.trim();

    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-4xl max-h-[90vh] flex flex-col p-0 border-white/10 bg-background/95 backdrop-blur-xl">
        <DialogHeader className="p-6 border-b border-white/10 bg-card/50">
          <DialogTitle className="text-2xl font-display flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            Página de Vendas: <span className="text-primary">{productTitle}</span>
          </DialogTitle>
          <DialogDescription>
            Copywrite persuasivo gerado por IA focado em conversão para mercado brasileiro.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-hidden relative">
          {generateMutation.isPending && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/80 backdrop-blur-sm z-10">
              <Loader2 className="w-12 h-12 text-primary animate-spin mb-6" />
              <h3 className="text-xl font-bold mb-2">Escrevendo a Copy...</h3>
              <p className="text-muted-foreground text-center max-w-sm">
                Nossa IA está aplicando frameworks de persuasão, focando nas dores da audiência e estruturando uma oferta irresistível.
              </p>
            </div>
          )}

          {generateMutation.isError && (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
              <div className="w-16 h-16 rounded-full bg-destructive/20 flex items-center justify-center mb-4">
                <AlertCircle className="w-8 h-8 text-destructive" />
              </div>
              <h3 className="text-xl font-bold mb-2">Erro ao gerar</h3>
              <p className="text-muted-foreground mb-6">Não foi possível gerar a página de vendas no momento.</p>
              <Button onClick={() => generateMutation.mutate({ id: analysisId, data: { productIndex: productIndex! } })}>
                Tentar Novamente
              </Button>
            </div>
          )}

          {generateMutation.data?.salesPage && (
            <ScrollArea className="h-full">
              <div className="p-6 md:p-8 space-y-10">
                {/* Hero Section */}
                <section className="text-center space-y-6 pb-10 border-b border-white/10">
                  <h1 className="text-4xl md:text-5xl font-extrabold text-white leading-tight">
                    {generateMutation.data.salesPage.headline}
                  </h1>
                  <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                    {generateMutation.data.salesPage.subheadline}
                  </p>
                  <div className="bg-primary/10 border border-primary/20 rounded-xl p-6 mt-8 max-w-2xl mx-auto box-glow">
                    <p className="text-lg font-medium text-primary-foreground">{generateMutation.data.salesPage.sections.hero}</p>
                  </div>
                </section>

                <div className="grid md:grid-cols-2 gap-10">
                  {/* Problem & Solution */}
                  <div className="space-y-8">
                    <section className="space-y-4">
                      <div className="inline-block px-3 py-1 rounded-full bg-destructive/10 text-destructive text-sm font-bold uppercase tracking-wider">O Problema</div>
                      <p className="text-muted-foreground leading-relaxed">
                        {generateMutation.data.salesPage.sections.problem}
                      </p>
                    </section>
                    
                    <section className="space-y-4">
                      <div className="inline-block px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 text-sm font-bold uppercase tracking-wider">A Solução</div>
                      <p className="text-white leading-relaxed font-medium">
                        {generateMutation.data.salesPage.sections.solution}
                      </p>
                    </section>
                  </div>

                  {/* Benefits & Deliverables */}
                  <div className="space-y-8">
                    <section className="bg-white/5 border border-white/10 rounded-2xl p-6">
                      <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-primary" /> O que você vai levar:
                      </h3>
                      <ul className="space-y-3">
                        {generateMutation.data.salesPage.valueBullets.map((bullet, i) => (
                          <li key={i} className="flex items-start gap-3">
                            <CheckCircle2 className="w-5 h-5 text-green-400 shrink-0 mt-0.5" />
                            <span className="text-sm text-muted-foreground">{bullet.replace('✓ ', '')}</span>
                          </li>
                        ))}
                      </ul>
                    </section>
                  </div>
                </div>

                {/* Offer & Guarantee */}
                <section className="bg-gradient-to-br from-primary/20 to-blue-600/20 border border-primary/30 rounded-3xl p-8 text-center relative overflow-hidden box-glow">
                  <div className="relative z-10 space-y-6 max-w-2xl mx-auto">
                    <h2 className="text-3xl font-bold text-white">A Oferta</h2>
                    <p className="text-lg text-primary-foreground/90">{generateMutation.data.salesPage.sections.offer}</p>
                    
                    <div className="bg-black/40 rounded-xl p-6 my-8 backdrop-blur-md border border-white/10">
                      <h4 className="text-green-400 font-bold mb-2">🛡️ Risco Zero</h4>
                      <p className="text-sm text-muted-foreground">{generateMutation.data.salesPage.sections.guarantee}</p>
                    </div>

                    <p className="text-xl font-bold text-white">{generateMutation.data.salesPage.sections.callToAction}</p>
                  </div>
                </section>
              </div>
            </ScrollArea>
          )}
        </div>

        <div className="p-4 border-t border-white/10 bg-card/80 backdrop-blur-md flex justify-between items-center">
          <Button variant="ghost" onClick={onClose}>Fechar</Button>
          
          <Button 
            className="bg-primary hover:bg-primary/90 text-white font-medium shadow-[0_0_20px_rgba(124,58,237,0.4)]"
            onClick={handleCopy}
            disabled={!generateMutation.data?.salesPage}
          >
            {copied ? (
              <><CheckCircle2 className="w-4 h-4 mr-2" /> Copiado!</>
            ) : (
              <><Copy className="w-4 h-4 mr-2" /> Copiar Tudo</>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
