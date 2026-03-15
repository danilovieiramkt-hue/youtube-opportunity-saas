import OpenAI from "openai";
import type { YouTubeVideoData } from "./youtube";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY!,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL!,
});

export interface ProductIdea {
  title: string;
  description: string;
  format: string;
  priceRange: string;
  targetAudience: string;
  painPoint: string;
}

export interface PotentialScore {
  grade: string;
  label: string;
  reason: string;
}

export function computePotentialScore(viewCount: number, commentCount: number, likeCount: number): PotentialScore {
  if (viewCount >= 300000) {
    return {
      grade: "S",
      label: "Potencial Extraordinário",
      reason: `${(viewCount / 1000).toFixed(0)}k visualizações com excelente engajamento`,
    };
  } else if (viewCount >= 100000) {
    return {
      grade: "A",
      label: "Alto Potencial",
      reason: `${(viewCount / 1000).toFixed(0)}k visualizações — audiência validada para monetização`,
    };
  } else if (viewCount >= 30000) {
    return {
      grade: "B",
      label: "Potencial Moderado",
      reason: `${(viewCount / 1000).toFixed(0)}k visualizações — pode gerar vendas com produto bem posicionado`,
    };
  } else {
    return {
      grade: "C",
      label: "Potencial Baixo",
      reason: `${(viewCount / 1000).toFixed(0)}k visualizações — audiência ainda pequena para escalar`,
    };
  }
}

export async function generateProductIdeas(videoData: YouTubeVideoData): Promise<ProductIdea[]> {
  const commentsSection = videoData.topComments.length > 0
    ? `\nCOMENTÁRIOS DO PÚBLICO (extraídos do vídeo):\n${videoData.topComments.map((c, i) => `${i + 1}. "${c}"`).join("\n")}`
    : "";

  const prompt = `Você é um especialista em criação de produtos digitais low ticket (R$17 a R$47) para o mercado brasileiro.

Analise o vídeo do YouTube abaixo e gere 10 ideias de produtos digitais que poderiam ser criados com base no conteúdo, na audiência e nas dores reais dos comentários.

DADOS DO VÍDEO:
- Título: ${videoData.title}
- Canal: ${videoData.channelName}
- Visualizações: ${videoData.viewCount.toLocaleString("pt-BR")}
- Likes: ${videoData.likeCount.toLocaleString("pt-BR")}
- Comentários: ${videoData.commentCount.toLocaleString("pt-BR")}
- Descrição: ${videoData.description.slice(0, 800)}${commentsSection}

Retorne um objeto JSON com a chave "products" contendo uma lista com EXATAMENTE 10 ideias de produtos.

Cada produto deve ter:
- "title": nome curto e chamativo do produto
- "description": promessa principal em 2-3 frases (o que entrega e por que comprar agora)
- "format": formato do produto (escolha entre: PDF, Checklist, Mini-curso, Template, Planilha, Script, Ebook, Swipe File)
- "priceRange": preço sugerido (escolha entre: "R$17", "R$27", "R$37" ou "R$47")
- "targetAudience": público-alvo específico (ex: "Mães de primeira viagem", "Freelancers iniciantes")
- "painPoint": problema exato que resolve (ex: "Não sabe como criar uma rotina de estudos consistente")

Responda APENAS com o JSON, sem markdown.`;

  const response = await openai.chat.completions.create({
    model: "gpt-5.2",
    max_completion_tokens: 8192,
    messages: [{ role: "user", content: prompt }],
  });

  const content = response.choices[0]?.message?.content ?? "{}";

  let parsed: { products: ProductIdea[] };
  try {
    parsed = JSON.parse(content);
  } catch {
    const match = content.match(/\{[\s\S]*\}/);
    if (match) {
      parsed = JSON.parse(match[0]);
    } else {
      throw new Error("Failed to parse AI response");
    }
  }

  return parsed.products;
}
