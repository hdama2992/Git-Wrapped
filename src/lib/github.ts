import {
  HeatmapDay,
  LanguageBreakdown,
  ProductivityHour,
  CommitVibes,
  Archetype,
  GitWrappedData,
} from "./types";

const LANGUAGE_COLORS: Record<string, string> = {
  JavaScript: "#f1e05a",
  TypeScript: "#3178c6",
  Python: "#3572A5",
  Java: "#b07219",
  "C++": "#f34b7d",
  C: "#555555",
  Go: "#00ADD8",
  Rust: "#dea584",
  Ruby: "#701516",
  PHP: "#4F5D95",
  Swift: "#F05138",
  Kotlin: "#A97BFF",
  HTML: "#e34c26",
  CSS: "#563d7c",
  Shell: "#89e051",
  Dart: "#00B4AB",
  Scala: "#c22d40",
  "C#": "#178600",
  Lua: "#000080",
  Vue: "#41b883",
  R: "#198CE7",
  Haskell: "#5e5086",
  Elixir: "#6e4a7e",
  Clojure: "#db5855",
};

interface GitHubRepo {
  name: string;
  owner: { login: string };
  fork: boolean;
  pushed_at: string;
}

interface GitHubCommit {
  commit: {
    author: { date: string; email: string };
    message: string;
  };
  author: { login: string } | null;
}

async function githubFetch(url: string, token: string) {
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github.v3+json",
    },
  });
  if (!res.ok) throw new Error(`GitHub API error: ${res.status} ${res.statusText}`);
  return res;
}

async function fetchAllPages<T>(url: string, token: string, maxPages = 5): Promise<T[]> {
  const results: T[] = [];
  let page = 1;
  while (page <= maxPages) {
    const separator = url.includes("?") ? "&" : "?";
    const res = await githubFetch(`${url}${separator}per_page=100&page=${page}`, token);
    const data: T[] = await res.json();
    if (data.length === 0) break;
    results.push(...data);
    if (data.length < 100) break;
    page++;
  }
  return results;
}

export async function analyzeGitHub(token: string): Promise<GitWrappedData> {
  const year = new Date().getFullYear(); // 2026
  const yearStart = `${year}-01-01T00:00:00Z`;
  const yearEnd = new Date().toISOString(); // up to right now

  // Fetch user profile
  const userRes = await githubFetch("https://api.github.com/user", token);
  const user = await userRes.json();

  // Fetch repos (up to 200, sorted by recent push)
  const repos = await fetchAllPages<GitHubRepo>(
    "https://api.github.com/user/repos?sort=pushed&type=owner",
    token,
    2
  );

  // Filter to repos active during the wrapped year, limit to top 50
  const activeRepos = repos
    .filter((r) => !r.fork && r.pushed_at >= yearStart && r.pushed_at <= yearEnd)
    .slice(0, 50);

  // Collect commits & languages
  const allCommits: GitHubCommit[] = [];
  const languageBytes: Record<string, number> = {};

  const commitPromises = activeRepos.map(async (repo) => {
    try {
      const commits = await fetchAllPages<GitHubCommit>(
        `https://api.github.com/repos/${repo.owner.login}/${repo.name}/commits?author=${user.login}&since=${yearStart}&until=${yearEnd}`,
        token,
        3
      );
      return commits;
    } catch {
      return [];
    }
  });

  const langPromises = activeRepos.map(async (repo) => {
    try {
      const res = await githubFetch(
        `https://api.github.com/repos/${repo.owner.login}/${repo.name}/languages`,
        token
      );
      return (await res.json()) as Record<string, number>;
    } catch {
      return {};
    }
  });

  const [commitResults, langResults] = await Promise.all([
    Promise.all(commitPromises),
    Promise.all(langPromises),
  ]);

  commitResults.forEach((commits) => allCommits.push(...commits));
  langResults.forEach((langs) => {
    Object.entries(langs).forEach(([lang, bytes]) => {
      languageBytes[lang] = (languageBytes[lang] || 0) + (bytes as number);
    });
  });

  // Build heatmap
  const heatmap = buildHeatmap(allCommits, year);
  const longestStreak = calculateLongestStreak(heatmap);

  // Build language breakdown
  const languages = buildLanguageBreakdown(languageBytes);

  // Build productivity clock
  const productivityClock = buildProductivityClock(allCommits);

  // Build commit vibes
  const commitVibes = buildCommitVibes(allCommits);

  // Determine archetype
  const archetype = determineArchetype(
    allCommits,
    productivityClock,
    languages,
    longestStreak,
    commitVibes
  );

  return {
    username: user.login,
    avatarUrl: user.avatar_url,
    year,
    totalCommits: allCommits.length,
    totalRepos: activeRepos.length,
    longestStreak,
    heatmap,
    languages,
    productivityClock,
    commitVibes,
    archetype,
  };
}

function buildHeatmap(commits: GitHubCommit[], year: number): HeatmapDay[] {
  const counts: Record<string, number> = {};
  commits.forEach((c) => {
    const date = c.commit.author.date.slice(0, 10);
    counts[date] = (counts[date] || 0) + 1;
  });

  const days: HeatmapDay[] = [];
  const start = new Date(year, 0, 1);
  const end = new Date(year, 11, 31);
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const dateStr = d.toISOString().slice(0, 10);
    days.push({ date: dateStr, count: counts[dateStr] || 0 });
  }
  return days;
}

function calculateLongestStreak(heatmap: HeatmapDay[]): number {
  let longest = 0;
  let current = 0;
  heatmap.forEach((day) => {
    if (day.count > 0) {
      current++;
      longest = Math.max(longest, current);
    } else {
      current = 0;
    }
  });
  return longest;
}

function buildLanguageBreakdown(languageBytes: Record<string, number>): LanguageBreakdown[] {
  const total = Object.values(languageBytes).reduce((a, b) => a + b, 0);
  if (total === 0) return [];

  return Object.entries(languageBytes)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 8)
    .map(([language, bytes]) => ({
      language,
      bytes,
      percentage: Math.round((bytes / total) * 1000) / 10,
      color: LANGUAGE_COLORS[language] || "#8b8b8b",
    }));
}

function buildProductivityClock(commits: GitHubCommit[]): ProductivityHour[] {
  const hours = Array.from({ length: 24 }, (_, i) => ({ hour: i, count: 0 }));
  commits.forEach((c) => {
    const hour = new Date(c.commit.author.date).getHours();
    hours[hour].count++;
  });
  return hours;
}

function buildCommitVibes(commits: GitHubCommit[]): CommitVibes {
  const vibes: CommitVibes = {
    fix: 0, feat: 0, refactor: 0, wip: 0, docs: 0, other: 0,
    topWord: "", totalCommits: commits.length,
  };

  const wordCounts: Record<string, number> = {};

  commits.forEach((c) => {
    const msg = c.commit.message.toLowerCase();
    if (msg.startsWith("fix") || msg.includes("fix:") || msg.includes("bugfix")) vibes.fix++;
    else if (msg.startsWith("feat") || msg.includes("feat:") || msg.includes("feature")) vibes.feat++;
    else if (msg.includes("refactor")) vibes.refactor++;
    else if (msg.includes("wip") || msg.includes("work in progress")) vibes.wip++;
    else if (msg.includes("doc") || msg.includes("readme")) vibes.docs++;
    else vibes.other++;

    // Extract words for top word
    const words = msg.replace(/[^a-z ]/g, "").split(/\s+/).filter((w) => w.length > 3);
    words.forEach((w) => {
      if (!["the", "and", "for", "this", "that", "with", "from", "into", "update", "merge"].includes(w)) {
        wordCounts[w] = (wordCounts[w] || 0) + 1;
      }
    });
  });

  const sorted = Object.entries(wordCounts).sort(([, a], [, b]) => b - a);
  vibes.topWord = sorted[0]?.[0] || "code";

  return vibes;
}

function determineArchetype(
  commits: GitHubCommit[],
  clock: ProductivityHour[],
  languages: LanguageBreakdown[],
  streak: number,
  vibes: CommitVibes
): Archetype {
  // Find peak hours
  const peakHour = clock.reduce((a, b) => (a.count > b.count ? a : b)).hour;
  const isNightOwl = peakHour >= 22 || peakHour <= 4;
  const isEarlyBird = peakHour >= 5 && peakHour <= 8;

  // Weekend warrior check
  const weekendCommits = commits.filter((c) => {
    const day = new Date(c.commit.author.date).getDay();
    return day === 0 || day === 6;
  }).length;
  const weekendRatio = commits.length > 0 ? weekendCommits / commits.length : 0;

  if (isNightOwl && vibes.refactor > vibes.feat)
    return { name: "The Midnight Refactorer", description: "You code when the world sleeps, polishing what already exists into something better.", emoji: "🌙" };
  if (commits.length <= 50 && commits.length > 0)
    return { name: "The One-Commit Wonder", description: "Quality over quantity. Each of your commits is deliberate and meaningful.", emoji: "🎯" };
  if (streak >= 30)
    return { name: "The Streak Machine", description: "Consistency is your superpower. You showed up day after day, building momentum.", emoji: "🔥" };
  if (languages.length >= 5)
    return { name: "The Polyglot", description: "You speak many languages — programming languages, that is. Versatility is your game.", emoji: "🌍" };
  if (weekendRatio > 0.35)
    return { name: "The Weekend Warrior", description: "Weekends are for coding. You bring passion to your projects outside of work hours.", emoji: "⚔️" };
  if (isEarlyBird)
    return { name: "The Early Bird", description: "While others hit snooze, you're already shipping code. Morning light fuels your productivity.", emoji: "🌅" };
  if (vibes.fix > vibes.feat)
    return { name: "The Fix-It Felix", description: "You see bugs where others see 'features.' Your mission: make everything work perfectly.", emoji: "🔧" };

  return { name: "The Feature Factory", description: "You're a building machine. New features, new ideas, new possibilities — you ship it all.", emoji: "🏭" };
}
