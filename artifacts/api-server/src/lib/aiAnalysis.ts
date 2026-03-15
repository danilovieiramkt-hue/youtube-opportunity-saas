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

export interface ValidationScore {
  level: "Low" | "Medium" | "High" | "Viral";
  label: string;
  description: string;
  viewCount: number;
}

const COPY_TRIGGER_WORDS = [
  "fácil",
  "facil",
  "rápido",
  "rapido",
  "iniciante",
  "passo a passo",
  "barato",
  "lucrativo",
  "simples",
  "sem experiência",
  "sem experiencia",
  "do zero",
  "gratuito",
  "grátis",
  "gratis",
  "ganhar dinheiro",
  "renda extra",
  "em casa",
  "online",
];

export function computeValidationScore(viewCount: number): ValidationScore {
  if (viewCount >= 200000) {
    return {
      level: "Viral",
      label: "Validação Viral",
      description: `${(viewCount / 1000).toFixed(0)}k visualizações — copy viral, demanda de mercado comprovada`,
      viewCount,
    };
  } else if (viewCount >= 50000) {
    return {
      level: "High",
      label: "Validação Alta",
      description: `${(viewCount / 1000).toFixed(0)}k visualizações — título validado com audiência ampla`,
      viewCount,
    };
  } else if (viewCount >= 10000) {
    return {
      level: "Medium",
      label: "Validação Média",
      description: `${(viewCount / 1000).toFixed(0)}k visualizações — audiência razoável para explorar`,
      viewCount,
    };
  } else {
    return {
      level: "Low",
      label: "Validação Baixa",
      description: `${(viewCount / 1000).toFixed(1)}k visualizações — sem validação de mercado suficiente`,
      viewCount,
    };
  }
}

export function extractCopyTriggers(title: string): string[] {
  const titleLower = title.toLowerCase();
  const found: string[] = [];
  for (const trigger of COPY_TRIGGER_WORDS) {
    if (titleLower.includes(trigger)) {
      const display = trigger.charAt(0).toUpperCase() + trigger.slice(1);
      if (!found.includes(display)) found.push(display);
    }
  }
  return found;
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
      label: "Potencial Moderado",
      reason: `${(viewCount / 1000).toFixed(0)}k visualizações — audiência ainda pequena para escalar`,
    };
  }
}

export async function generateProductIdeas(
  videoData: YouTubeVideoData,
  copyTriggers: string[],
): Promise<ProductIdea[]> {
  const commentsSection = videoData.topComments.length > 0
    ? `\nCOMENTÁRIOS DO PÚBLICO (extraídos do vídeo):\n${videoData.topComments.map((c, i) => `${i + 1}. "${c}"`).join("\n")}`
    : "";

  const triggersSection = copyTriggers.length > 0
    ? `\nGATILHOS DE COPY DETECTADOS NO TÍTULO: ${copyTriggers.join(", ")}\n(Use esses gatilhos para nomear e descrever os produtos — eles já foram validados pelo mercado)`
    : "";

  const prompt = `Você é um especialista em criação de produtos digitais low ticket para o mercado brasileiro.

Analise o vídeo do YouTube abaixo e gere 10 ideias de produtos digitais com base no conteúdo, nos comentários e nos gatilhos de copy já validados pelo título viral do vídeo.

DADOS DO VÍDEO:
- Título: ${videoData.title}
- Canal: ${videoData.channelName}
- Visualizações: ${videoData.viewCount.toLocaleString("pt-BR")}
- Likes: ${videoData.likeCount.toLocaleString("pt-BR")}
- Comentários: ${videoData.commentCount.toLocaleString("pt-BR")}
- Descrição: ${videoData.description.slice(0, 800)}${triggersSection}${commentsSection}

Retorne um objeto JSON com a chave "products" contendo EXATAMENTE 10 ideias de produtos.

Cada produto deve ter:
- "title": nome curto e chamativo, preferencialmente usando os gatilhos detectados do título
- "description": promessa principal em 2-3 frases diretas (o que entrega e por que comprar agora)
- "format": formato do produto (escolha entre: Ebook, Checklist, Mini-curso, Template, Planilha, Script, Swipe File)
- "priceRange": preço sugerido (escolha entre: "R$17", "R$27", "R$37", "R$47", "R$57" ou "R$67")
- "targetAudience": público-alvo específico (ex: "Mães de primeira viagem", "Freelancers iniciantes")
- "painPoint": problema exato que resolve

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
