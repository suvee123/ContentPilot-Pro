import type { BlogPost } from "./types";
import { storage, uid } from "./storage";

const now = () => new Date().toISOString();
const daysAgo = (d: number) => new Date(Date.now() - 1000 * 60 * 60 * 24 * d).toISOString();

const COVERS = {
  freelance:
    "https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=1600&q=80",
  seo:
    "https://images.unsplash.com/photo-1432888622747-4eb9a8efeb07?auto=format&fit=crop&w=1600&q=80",
  calendar:
    "https://images.unsplash.com/photo-1506784983877-45594efa4cbe?auto=format&fit=crop&w=1600&q=80",
  productivity:
    "https://images.unsplash.com/photo-1483058712412-4245e9b90334?auto=format&fit=crop&w=1600&q=80",
  longform:
    "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1600&q=80",
};

function makeDemoPosts(userId: string): BlogPost[] {
  return [
    {
      id: uid(),
      userId,
      title: "How to Build a Sustainable Freelance Writing Business",
      slug: "how-to-build-a-sustainable-freelance-writing-business",
      author: "Demo Writer",
      category: "Freelancing",
      tags: ["freelance", "business", "career"],
      excerpt:
        "Most freelance careers fail in year two, not year one. Here is the operating system I use to stay booked without burning out.",
      coverImage: COVERS.freelance,
      coverAlt: "A writer's desk with a notebook, coffee, and laptop in soft morning light",
      sections: [
        { id: uid(), type: "heading", level: 2, text: "Treat your business like a product" },
        {
          id: uid(),
          type: "paragraph",
          text: "The writers who last the longest are the ones who think in systems: a pricing system, a pitching system, a delivery system. Each gets refined every quarter the same way a product team would.",
        },
        {
          id: uid(),
          type: "quote",
          text: "You are not a freelancer with one big client. You are a one-person studio with a portfolio.",
        },
        {
          id: uid(),
          type: "checklist",
          items: [
            { id: uid(), text: "Set a minimum project rate and never go below it", checked: true },
            { id: uid(), text: "Send 5 cold pitches every Monday morning", checked: true },
            { id: uid(), text: "Invoice the day the work ships", checked: false },
            { id: uid(), text: "Review the pipeline every Friday", checked: false },
          ],
        },
      ],
      links: [
        { id: uid(), label: "Freelance rate calculator", url: "https://allyourcontent.com" },
        { id: uid(), label: "Cold pitch templates", url: "https://contently.net" },
      ],
      status: "published",
      createdAt: daysAgo(14),
      updatedAt: daysAgo(2),
    },
    {
      id: uid(),
      userId,
      title: "SEO Writing Best Practices for 2025",
      slug: "seo-writing-best-practices-for-2025",
      author: "Demo Writer",
      category: "SEO",
      tags: ["seo", "google", "search"],
      excerpt:
        "Search has changed. Keyword stuffing is dead, intent is everything, and AI-generated fluff is being downranked in real time.",
      coverImage: COVERS.seo,
      coverAlt: "An analytics dashboard with search traffic graphs",
      sections: [
        { id: uid(), type: "heading", level: 2, text: "Write for intent, not keywords" },
        {
          id: uid(),
          type: "paragraph",
          text: "Google's helpful content updates have moved the needle decisively toward depth over density. Pick one question per article and answer it better than anyone else on the first page.",
        },
        {
          id: uid(),
          type: "checklist",
          items: [
            { id: uid(), text: "Map every post to a single search intent", checked: true },
            { id: uid(), text: "Front-load the answer in the first 100 words", checked: true },
            { id: uid(), text: "Add original screenshots, data, or quotes", checked: false },
            { id: uid(), text: "Refresh top posts every 90 days", checked: false },
          ],
        },
        {
          id: uid(),
          type: "quote",
          text: "Rankings follow usefulness. Reverse that order and you'll be optimizing forever.",
        },
      ],
      links: [
        { id: uid(), label: "Google Search Central", url: "https://developers.google.com/search" },
        { id: uid(), label: "Ahrefs blog", url: "https://ahrefs.com/blog" },
      ],
      status: "published",
      createdAt: daysAgo(10),
      updatedAt: daysAgo(1),
    },
    {
      id: uid(),
      userId,
      title: "Creating a Content Calendar That Actually Works",
      slug: "creating-a-content-calendar-that-actually-works",
      author: "Demo Writer",
      category: "Content Marketing",
      tags: ["planning", "calendar", "workflow"],
      excerpt:
        "Most calendars become to-do graveyards. The trick is treating them as a forecast, not a contract.",
      coverImage: COVERS.calendar,
      coverAlt: "A printed monthly planner with sticky notes",
      sections: [
        { id: uid(), type: "heading", level: 2, text: "Plan in themes, ship in batches" },
        {
          id: uid(),
          type: "paragraph",
          text: "Lock the month's theme, then batch research, drafting, and editing into focused blocks. Context switching is the real productivity tax.",
        },
        {
          id: uid(),
          type: "checklist",
          items: [
            { id: uid(), text: "Pick one theme per month", checked: false },
            { id: uid(), text: "Outline four posts in a single sitting", checked: false },
            { id: uid(), text: "Schedule a weekly publish slot", checked: false },
          ],
        },
      ],
      links: [
        { id: uid(), label: "Notion content calendar template", url: "https://notion.so" },
      ],
      status: "draft",
      createdAt: daysAgo(6),
      updatedAt: daysAgo(1),
    },
    {
      id: uid(),
      userId,
      title: "Productivity Systems for Content Creators",
      slug: "productivity-systems-for-content-creators",
      author: "Demo Writer",
      category: "Productivity",
      tags: ["focus", "habits", "deep-work"],
      excerpt:
        "The creators I admire most don't grind harder. They've quietly engineered their week to make deep work the default.",
      coverImage: COVERS.productivity,
      coverAlt: "A minimal workspace with a laptop and headphones",
      sections: [
        {
          id: uid(),
          type: "paragraph",
          text: "A productivity system is just a set of defaults: where ideas land, how drafts move, when you ship. The goal is to make the next action obvious without thinking about it.",
        },
        {
          id: uid(),
          type: "quote",
          text: "Discipline is overrated. Defaults are everything.",
        },
        {
          id: uid(),
          type: "checklist",
          items: [
            { id: uid(), text: "One inbox for ideas — capture, don't organize", checked: false },
            { id: uid(), text: "Two 90-minute deep work blocks per day", checked: false },
            { id: uid(), text: "Friday review: archive, plan, reset", checked: false },
          ],
        },
      ],
      links: [],
      status: "draft",
      createdAt: daysAgo(4),
      updatedAt: daysAgo(1),
    },
    {
      id: uid(),
      userId,
      title: "Beginner's Guide to Long-Form Blog Writing",
      slug: "beginners-guide-to-long-form-blog-writing",
      author: "Demo Writer",
      category: "Blogging",
      tags: ["writing", "long-form", "structure"],
      excerpt:
        "Long-form isn't about word count. It's about earning the reader's attention paragraph by paragraph.",
      coverImage: COVERS.longform,
      coverAlt: "An open book on a wooden table",
      sections: [
        { id: uid(), type: "heading", level: 2, text: "Start with a question worth answering" },
        {
          id: uid(),
          type: "paragraph",
          text: "Long-form lives or dies on the opening. Pick a question your reader is already asking and promise a useful answer in the first two sentences.",
        },
        {
          id: uid(),
          type: "checklist",
          items: [
            { id: uid(), text: "Write the headline before the draft", checked: true },
            { id: uid(), text: "Outline H2s before paragraphs", checked: true },
            { id: uid(), text: "Cut 20% in the final pass", checked: false },
          ],
        },
      ],
      links: [
        { id: uid(), label: "On Writing Well — William Zinsser", url: "https://en.wikipedia.org/wiki/On_Writing_Well" },
      ],
      status: "published",
      createdAt: daysAgo(20),
      updatedAt: daysAgo(3),
    },
  ];
}

export function seedDemoPostsIfNeeded(userId: string) {
  if (typeof window === "undefined") return;
  if (storage.isDemoSeeded()) return;
  const existing = storage.getPosts();
  const next = [...makeDemoPosts(userId), ...existing];
  storage.setPosts(next);
  storage.markDemoSeeded();
}
