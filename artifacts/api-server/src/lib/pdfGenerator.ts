import PDFDocument from "pdfkit";
import { Readable } from "stream";

export interface AnalysisDataForPDF {
  videoInfo: {
    videoId: string;
    title: string;
    channelName: string;
    viewCount: number;
    likeCount: number;
    commentCount: number;
    publishedAt: string;
    description: string;
    thumbnailUrl: string;
  };
  potentialScore: {
    grade: string;
    score: number;
    label: string;
  };
  validationScore: {
    level: string;
    label: string;
    description: string;
    viewCount: number;
  };
  copyTriggers: string[];
  productIdeas: Array<{
    productTitle: string;
    description: string;
    format: string;
    priceRange: string;
    targetAudience: string;
    painPoint: string;
  }>;
}

export function generateAnalysisPDF(analysis: AnalysisDataForPDF): Readable {
  const doc = new PDFDocument({ margin: 40 });
  const stream = new Readable({ read() {} });

  doc.pipe(stream as any);

  // ===== Header =====
  doc.fontSize(24).font("Helvetica-Bold").text("Análise de Vídeo YouTube", { align: "center" });
  doc.fontSize(10).fillColor("#666").text("Relatório Completo de Análise", { align: "center" });
  doc.moveDown(1);

  // ===== Video Info Section =====
  doc.fontSize(14).fillColor("#000").font("Helvetica-Bold").text("📹 Informações do Vídeo");
  doc.fontSize(10).font("Helvetica");
  doc.fillColor("#333");
  
  doc.text(`Título: ${analysis.videoInfo.title}`, { width: 500 });
  doc.text(`Canal: ${analysis.videoInfo.channelName}`);
  doc.text(`Data de Publicação: ${new Date(analysis.videoInfo.publishedAt).toLocaleDateString("pt-BR")}`);
  
  doc.moveDown(0.5);
  doc.fontSize(9).fillColor("#666");
  doc.text(`Views: ${analysis.videoInfo.viewCount.toLocaleString("pt-BR")} | `, { continued: true });
  doc.text(`Likes: ${analysis.videoInfo.likeCount.toLocaleString("pt-BR")} | `, { continued: true });
  doc.text(`Comentários: ${analysis.videoInfo.commentCount.toLocaleString("pt-BR")}`);
  
  doc.moveDown(0.5);
  doc.fontSize(9).font("Helvetica-Oblique").fillColor("#555");
  doc.text(analysis.videoInfo.description, { width: 500 });
  
  doc.moveDown(1.5);

  // ===== Scores Section =====
  doc.fontSize(14).font("Helvetica-Bold").fillColor("#000").text("📊 Métricas de Análise");
  doc.fontSize(10).font("Helvetica");
  
  // Potential Score
  doc.fillColor("#333");
  doc.text(`Potencial do Vídeo: Grade ${analysis.potentialScore.grade}`, { continued: true });
  doc.fillColor("#0066cc");
  doc.text(` (${analysis.potentialScore.label})`, { width: 400 });
  doc.fontSize(9).fillColor("#666");
  doc.text(`Score: ${analysis.potentialScore.score.toFixed(2)}/100`);
  
  doc.moveDown(0.5);
  
  // Validation Score
  doc.fontSize(10).fillColor("#333");
  doc.text(`Validação de Mercado: ${analysis.validationScore.label}`, { continued: true });
  doc.fillColor("#28a745");
  doc.text(` (${analysis.validationScore.level})`);
  doc.fontSize(9).fillColor("#666");
  doc.text(analysis.validationScore.description);
  
  doc.moveDown(1.5);

  // ===== Copy Triggers Section =====
  if (analysis.copyTriggers && analysis.copyTriggers.length > 0) {
    doc.fontSize(14).font("Helvetica-Bold").fillColor("#000").text("🎯 Gatilhos de Copy Identificados");
    doc.fontSize(9).font("Helvetica").fillColor("#333");
    analysis.copyTriggers.forEach((trigger) => {
      doc.text(`• ${trigger}`);
    });
    doc.moveDown(1.5);
  }

  // ===== Product Ideas Section =====
  if (analysis.productIdeas && analysis.productIdeas.length > 0) {
    doc.fontSize(14).font("Helvetica-Bold").fillColor("#000").text("💡 Ideias de Produtos");
    doc.moveDown(0.5);

    analysis.productIdeas.forEach((product, index) => {
      doc.fontSize(11).font("Helvetica-Bold").fillColor("#0066cc");
      doc.text(`${index + 1}. ${product.productTitle}`);
      
      doc.fontSize(9).font("Helvetica").fillColor("#333");
      doc.text(`Descrição: ${product.description}`);
      doc.text(`Formato: ${product.format}`, { width: 500 });
      doc.text(`Faixa de Preço: ${product.priceRange}`);
      doc.text(`Público-Alvo: ${product.targetAudience}`, { width: 500 });
      doc.text(`Ponto de Dor: ${product.painPoint}`, { width: 500 });
      
      if (index < analysis.productIdeas.length - 1) {
        doc.moveDown(1);
        doc.strokeColor("#ddd").moveTo(40, doc.y).lineTo(550, doc.y).stroke();
        doc.moveDown(0.5);
      } else {
        doc.moveDown(1);
      }
    });
  }

  // ===== Product Structure Section =====
  doc.moveDown(1);
  doc.fontSize(14).font("Helvetica-Bold").fillColor("#000").text("🏗️ Estrutura do Produto");
  doc.fontSize(9).font("Helvetica").fillColor("#666");
  doc.text("A estrutura de cada produto segue os seguintes componentes:");
  doc.moveDown(0.3);
  doc.text("• Proposta de Valor: O que diferencia o produto", { width: 500 });
  doc.text("• Público-Alvo: Quem são os clientes ideais", { width: 500 });
  doc.text("• Formato de Entrega: Forma como o produto é disponibilizado", { width: 500 });
  doc.text("• Estratégia de Precificação: Posicionamento no mercado", { width: 500 });
  
  doc.moveDown(1.5);

  // ===== Sales Roadmap Section =====
  doc.fontSize(14).font("Helvetica-Bold").fillColor("#000").text("🚀 Roteiro de Vendas");
  doc.fontSize(9).font("Helvetica").fillColor("#333");
  
  doc.text("Fase 1: Aquisição de Tráfego", { underline: true });
  doc.fontSize(8).fillColor("#666").text("• Redirecionar audience do vídeo YouTube para página de vendas");
  doc.text("• Criar campanhas segmentadas por interesse");
  doc.moveDown(0.3);
  
  doc.fontSize(9).fillColor("#333").text("Fase 2: Conversão", { underline: true });
  doc.fontSize(8).fillColor("#666").text("• Otimizar página de vendas com copy persuasivo");
  doc.text("• Incluir prova social e depoimentos");
  doc.text("• Oferecer garantia ou período de teste");
  doc.moveDown(0.3);
  
  doc.fontSize(9).fillColor("#333").text("Fase 3: Escalabilidade", { underline: true });
  doc.fontSize(8).fillColor("#666").text("• Analisar métricas de conversão");
  doc.text("• Aumentar investimento em canais de maior ROI");
  doc.text("• Implementar upsells e ofertas complementares");
  doc.moveDown(0.3);
  
  doc.fontSize(9).fillColor("#333").text("Fase 4: Retenção", { underline: true });
  doc.fontSize(8).fillColor("#666").text("• Criar programa de pós-venda");
  doc.text("• Coletar feedback para melhorias");
  doc.text("• Manter comunicação com clientes via email");

  doc.moveDown(2);
  doc.fontSize(8).fillColor("#999").font("Helvetica-Oblique");
  doc.text("Relatório gerado automaticamente pelo Low-Ticket Factory", { align: "center" });
  doc.text(new Date().toLocaleDateString("pt-BR", { year: "numeric", month: "long", day: "numeric" }), { align: "center" });

  doc.end();

  return stream;
}
