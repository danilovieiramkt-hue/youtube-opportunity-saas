import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY!,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL!,
});

export interface SalesPageData {
  headline: string;
  subheadline: string;
  mainPromise: string;
  customerProblem: string;
  benefits: string[];
  valueBullets: string[];
  sections: {
    hero: string;
    problem: string;
    solution: string;
    benefits: string;
    productContent: string;
    offer: string;
    guarantee: string;
    callToAction: string;
  };
  productTitle: string;
  priceRange: string;
  format: string;
  targetAudience: string;
}

interface ProductInput {
  productTitle: string;
  description: string;
  format: string;
  priceRange: string;
  targetAudience: string;
  painPoint: string;
  videoTitle?: string;
  channelName?: string;
}

export async function generateSalesPageContent(product: ProductInput): Promise<SalesPageData> {
  const context = product.videoTitle
    ? `\nContexto: baseado em conteúdo do vídeo "${product.videoTitle}"${product.channelName ? ` do canal ${product.channelName}` : ""}.`
    : "";

  const prompt = `Você é um copywriter especialista em páginas de vendas para produtos digitais low ticket no mercado brasileiro.

Crie uma página de vendas completa e persuasiva para o seguinte produto:

PRODUTO:
- Nome: ${product.productTitle}
- Formato: ${product.format}
- Preço: ${product.priceRange}
- Público-alvo: ${product.targetAudience}
- Dor que resolve: ${product.painPoint}
- Descrição: ${product.description}${context}

Gere o conteúdo completo em português brasileiro, com linguagem direta, empática e persuasiva.

Retorne um JSON com a seguinte estrutura exata:
{
  "headline": "Headline principal impactante (máx 10 palavras, foca no resultado desejado)",
  "subheadline": "Subheadline que complementa a headline e especifica o público (1-2 frases)",
  "mainPromise": "A promessa central do produto em 1 frase poderosa",
  "customerProblem": "Descrição empática do problema do cliente em 2-3 frases",
  "benefits": [
    "Benefício 1 direto e específico",
    "Benefício 2 direto e específico",
    "Benefício 3 direto e específico",
    "Benefício 4 direto e específico",
    "Benefício 5 direto e específico",
    "Benefício 6 direto e específico"
  ],
  "valueBullets": [
    "✓ O que você vai aprender/obter: item 1 com resultado específico",
    "✓ O que você vai aprender/obter: item 2 com resultado específico",
    "✓ O que você vai aprender/obter: item 3 com resultado específico",
    "✓ O que você vai aprender/obter: item 4 com resultado específico",
    "✓ O que você vai aprender/obter: item 5 com resultado específico"
  ],
  "sections": {
    "hero": "Texto completo da seção Hero (3-5 frases)",
    "problem": "Texto completo da seção Problema (4-6 frases)",
    "solution": "Texto completo da seção Solução (4-6 frases)",
    "benefits": "Texto introdutório da seção de benefícios (2-3 frases)",
    "productContent": "O que está incluso no produto — liste os módulos/conteúdos (4-6 itens em forma de texto)",
    "offer": "Texto da oferta — valor do produto, bônus se houver, urgência (3-4 frases)",
    "guarantee": "Texto da garantia — 7 dias de garantia incondicional (2-3 frases)",
    "callToAction": "Texto final do CTA — crie urgência e reforce a transformação (3-4 frases)"
  }
}

Responda APENAS com o JSON, sem markdown.`;

  const response = await openai.chat.completions.create({
    model: "gpt-5.2",
    max_completion_tokens: 8192,
    messages: [{ role: "user", content: prompt }],
  });

  const content = response.choices[0]?.message?.content ?? "{}";

  let parsed: Omit<SalesPageData, "productTitle" | "priceRange" | "format" | "targetAudience">;
  try {
    parsed = JSON.parse(content);
  } catch {
    const match = content.match(/\{[\s\S]*\}/);
    if (match) {
      parsed = JSON.parse(match[0]);
    } else {
      throw new Error("Failed to parse AI response for sales page");
    }
  }

  return {
    ...parsed,
    productTitle: product.productTitle,
    priceRange: product.priceRange,
    format: product.format,
    targetAudience: product.targetAudience,
  };
}
