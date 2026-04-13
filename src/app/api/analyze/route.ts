import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { analyzeGitHub } from "@/lib/github";

export async function GET() {
  const session = await getServerSession(authOptions);

  if (!session) {
    return Response.json({ error: "Not authenticated" }, { status: 401 });
  }

  const accessToken = (session as unknown as Record<string, unknown>).accessToken as string;

  if (!accessToken) {
    return Response.json({ error: "No access token" }, { status: 401 });
  }

  try {
    const data = await analyzeGitHub(accessToken);
    return Response.json(data);
  } catch (error) {
    console.error("Analysis error:", error);
    return Response.json(
      { error: "Failed to analyze GitHub data" },
      { status: 500 }
    );
  }
}
