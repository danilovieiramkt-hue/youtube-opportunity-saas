export function extractVideoId(url: string): string | null {
  try {
    const u = new URL(url);
    if (u.hostname === "youtu.be") return u.pathname.slice(1);
    if (u.hostname.includes("youtube.com")) {
      return u.searchParams.get("v");
    }
    return null;
  } catch {
    return null;
  }
}

export interface YouTubeVideoData {
  videoId: string;
  title: string;
  channelName: string;
  viewCount: number;
  likeCount: number;
  commentCount: number;
  publishedAt: string;
  description: string;
  thumbnailUrl: string;
  topComments: string[];
}

export async function fetchYouTubeVideoData(videoId: string, apiKey: string): Promise<YouTubeVideoData> {
  const fields = "items(id,snippet(title,channelTitle,publishedAt,description,thumbnails),statistics(viewCount,likeCount,commentCount))";
  const url = `https://www.googleapis.com/youtube/v3/videos?id=${videoId}&part=snippet,statistics&fields=${encodeURIComponent(fields)}&key=${apiKey}`;

  const res = await fetch(url);
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`YouTube API error: ${res.status} ${text}`);
  }

  const data = await res.json() as any;

  if (!data.items || data.items.length === 0) {
    throw new Error("Vídeo não encontrado. Verifique se o link está correto e o vídeo é público.");
  }

  const item = data.items[0];
  const snippet = item.snippet;
  const statistics = item.statistics;

  let topComments: string[] = [];
  try {
    const commentsUrl = `https://www.googleapis.com/youtube/v3/commentThreads?videoId=${videoId}&part=snippet&order=relevance&maxResults=20&key=${apiKey}`;
    const commentsRes = await fetch(commentsUrl);
    if (commentsRes.ok) {
      const commentsData = await commentsRes.json() as any;
      topComments = (commentsData.items ?? [])
        .map((c: any) => c.snippet?.topLevelComment?.snippet?.textDisplay ?? "")
        .filter((t: string) => t.length > 10 && t.length < 400)
        .slice(0, 20);
    }
  } catch (e) {
    console.warn("Could not fetch comments:", e);
  }

  return {
    videoId,
    title: snippet.title ?? "Unknown Title",
    channelName: snippet.channelTitle ?? "Unknown Channel",
    viewCount: parseInt(statistics.viewCount ?? "0", 10),
    likeCount: parseInt(statistics.likeCount ?? "0", 10),
    commentCount: parseInt(statistics.commentCount ?? "0", 10),
    publishedAt: snippet.publishedAt ?? "",
    description: snippet.description ?? "",
    thumbnailUrl: snippet.thumbnails?.high?.url ?? snippet.thumbnails?.default?.url ?? "",
    topComments,
  };
}
