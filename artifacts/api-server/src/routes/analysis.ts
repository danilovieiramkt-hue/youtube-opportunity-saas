import { Router, type IRouter, type Request, type Response } from "express";
import { db, analysesTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import {
  AnalyzeVideoBody,
  AnalyzeVideoResponse,
  GetAnalysisHistoryResponse,
  GetAnalysisByIdResponse,
  GenerateSalesPageBody,
  GenerateSalesPageResponse,
} from "@workspace/api-zod";
import { extractVideoId, fetchYouTubeVideoData } from "../lib/youtube";
import { computePotentialScore, generateProductIdeas } from "../lib/aiAnalysis";
import { generateSalesPageContent } from "../lib/salesPageGenerator";

const router: IRouter = Router();

router.post("/analyze", async (req: Request, res: Response) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const parsed = AnalyzeVideoBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "URL do vídeo inválida" });
    return;
  }

  const { videoUrl } = parsed.data;

  const videoId = extractVideoId(videoUrl);
  if (!videoId) {
    res.status(400).json({ error: "URL do YouTube inválida. Use um link como https://youtube.com/watch?v=..." });
    return;
  }

  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) {
    res.status(500).json({ error: "YouTube API key não configurada" });
    return;
  }

  let videoData;
  try {
    videoData = await fetchYouTubeVideoData(videoId, apiKey);
  } catch (err: any) {
    console.error("YouTube fetch error:", err);
    res.status(400).json({ error: err.message ?? "Erro ao buscar dados do vídeo" });
    return;
  }

  const potentialScore = computePotentialScore(videoData.viewCount, videoData.commentCount, videoData.likeCount);

  let productIdeas;
  try {
    productIdeas = await generateProductIdeas(videoData);
  } catch (err: any) {
    console.error("AI generation error:", err);
    res.status(500).json({ error: "Erro ao gerar ideias de produto" });
    return;
  }

  const [analysis] = await db.insert(analysesTable).values({
    userId: req.user.id,
    videoId: videoData.videoId,
    videoTitle: videoData.title,
    channelName: videoData.channelName,
    viewCount: videoData.viewCount,
    likeCount: videoData.likeCount,
    commentCount: videoData.commentCount,
    publishedAt: videoData.publishedAt,
    description: videoData.description,
    thumbnailUrl: videoData.thumbnailUrl,
    potentialScore: potentialScore as unknown as Record<string, unknown>,
    productIdeas: productIdeas as unknown as Record<string, unknown>[],
  }).returning();

  const result = AnalyzeVideoResponse.parse({
    id: analysis.id,
    userId: analysis.userId,
    videoInfo: {
      videoId: analysis.videoId,
      title: analysis.videoTitle,
      channelName: analysis.channelName,
      viewCount: analysis.viewCount,
      likeCount: analysis.likeCount,
      commentCount: analysis.commentCount,
      publishedAt: analysis.publishedAt,
      description: analysis.description,
      thumbnailUrl: analysis.thumbnailUrl,
    },
    potentialScore: analysis.potentialScore,
    productIdeas: analysis.productIdeas,
    createdAt: analysis.createdAt.toISOString(),
  });

  res.json(result);
});

router.get("/history", async (req: Request, res: Response) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const analyses = await db
    .select()
    .from(analysesTable)
    .where(eq(analysesTable.userId, req.user.id))
    .orderBy(desc(analysesTable.createdAt))
    .limit(50);

  const result = GetAnalysisHistoryResponse.parse({
    analyses: analyses.map((a) => ({
      id: a.id,
      userId: a.userId,
      videoInfo: {
        videoId: a.videoId,
        title: a.videoTitle,
        channelName: a.channelName,
        viewCount: a.viewCount,
        likeCount: a.likeCount,
        commentCount: a.commentCount,
        publishedAt: a.publishedAt,
        description: a.description,
        thumbnailUrl: a.thumbnailUrl,
      },
      potentialScore: a.potentialScore,
      productIdeas: a.productIdeas,
      createdAt: a.createdAt.toISOString(),
    })),
  });

  res.json(result);
});

router.get("/:id", async (req: Request, res: Response) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const id = parseInt(String(req.params.id), 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "ID inválido" });
    return;
  }

  const [analysis] = await db
    .select()
    .from(analysesTable)
    .where(eq(analysesTable.id, id));

  if (!analysis || analysis.userId !== req.user.id) {
    res.status(404).json({ error: "Análise não encontrada" });
    return;
  }

  const result = GetAnalysisByIdResponse.parse({
    id: analysis.id,
    userId: analysis.userId,
    videoInfo: {
      videoId: analysis.videoId,
      title: analysis.videoTitle,
      channelName: analysis.channelName,
      viewCount: analysis.viewCount,
      likeCount: analysis.likeCount,
      commentCount: analysis.commentCount,
      publishedAt: analysis.publishedAt,
      description: analysis.description,
      thumbnailUrl: analysis.thumbnailUrl,
    },
    potentialScore: analysis.potentialScore,
    productIdeas: analysis.productIdeas,
    createdAt: analysis.createdAt.toISOString(),
  });

  res.json(result);
});

router.post("/:id/sales-page", async (req: Request, res: Response) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const id = parseInt(String(req.params.id), 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "ID inválido" });
    return;
  }

  const parsed = GenerateSalesPageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Dados inválidos" });
    return;
  }

  const { productIndex } = parsed.data;

  const [analysis] = await db
    .select()
    .from(analysesTable)
    .where(eq(analysesTable.id, id));

  if (!analysis || analysis.userId !== req.user.id) {
    res.status(404).json({ error: "Análise não encontrada" });
    return;
  }

  const productIdeas = analysis.productIdeas as any[];
  const product = productIdeas[productIndex];

  if (!product) {
    res.status(400).json({ error: "Produto não encontrado" });
    return;
  }

  let salesPage;
  try {
    salesPage = await generateSalesPageContent({
      productTitle: product.title,
      description: product.description,
      format: product.format,
      priceRange: product.priceRange,
      targetAudience: product.targetAudience,
      painPoint: product.painPoint,
      videoTitle: analysis.videoTitle,
      channelName: analysis.channelName,
    });
  } catch (err: any) {
    console.error("Sales page generation error:", err);
    res.status(500).json({ error: "Erro ao gerar página de vendas" });
    return;
  }

  const result = GenerateSalesPageResponse.parse({
    salesPage,
    product,
  });

  res.json(result);
});

export default router;
