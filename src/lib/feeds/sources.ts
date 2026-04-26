import type { FeedSource } from "@/types/feed";

export const FEED_SOURCES: FeedSource[] = [
  {
    id: "krebs",
    name: "Krebs on Security",
    url: "https://krebsonsecurity.com/feed/",
    type: "rss",
  },
  {
    id: "bleeping",
    name: "BleepingComputer",
    url: "https://www.bleepingcomputer.com/feed/",
    type: "rss",
  },
  {
    id: "hackernews",
    name: "The Hacker News",
    url: "https://feeds.feedburner.com/TheHackersNews",
    type: "rss",
  },
  {
    id: "darkreading",
    name: "Dark Reading",
    url: "https://www.darkreading.com/rss.xml",
    type: "rss",
  },
  {
    id: "reddit_netsec",
    name: "r/netsec",
    url: "https://www.reddit.com/r/netsec/.json?limit=25",
    type: "reddit",
  },
  {
    id: "reddit_cybersecurity",
    name: "r/cybersecurity",
    url: "https://www.reddit.com/r/cybersecurity/.json?limit=25",
    type: "reddit",
  },
];

export const SOURCE_COLORS: Record<string, string> = {
  krebs: "text-terminal-amber",
  bleeping: "text-terminal-cyan",
  hackernews: "text-terminal-green",
  darkreading: "text-terminal-purple",
  reddit_netsec: "text-terminal-yellow",
  reddit_cybersecurity: "text-terminal-yellow",
};
