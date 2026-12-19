import { courseUrl } from "@/lib/projects/courseRoutes";
import { projects } from "@/lib/projects/projectData";
import { independentProjects } from "@/lib/projects/independentProjects";
import { googleSpecializations } from "@/components/sections/about/data";
import type { View } from "./Launcher";

export interface Answer {
  title: string;
  text: string;
  topics: string;
  view: View;
  href?: string;
}

const profile: Answer[] = [
  { title: "Jothish Gandham", topics: "about profile who background education university college degree studying graduate student",
    text: "Jothish is studying B.Tech CSE (Cyber Security) at Sandip University, Nashik (2024–2028). His portfolio focuses on defensive security and Tier 1 SOC work.", view: "Analyst ID" },
  { title: "SOC opportunities", topics: "available availability hire hiring job looking role location based opportunities opportunity contact email resume cv recruiter reach experience",
    text: "Jothish is open to SOC opportunities. He is based in Guntur, India. His experience here is documented through student projects and home labs. Contact him at jothishgandham2@gmail.com.", view: "Recruiter", href: "/resume" },
  { title: "Technical skills", topics: "skill tools stack languages technologies know software siem splunk analyst",
    text: "Jothish practices log analysis with Linux and Splunk, network investigation with Wireshark, data filtering with SQL and automation with Python.", view: "Projects" },
  { title: "Google credentials", topics: "certifications certificates credentials earned completed badges google courses",
    text: googleSpecializations.map(c => c.title).join(" · ") + ". Open the badge collection for the individual Credly links.", view: "Badges" },
  { title: "Project gallery", topics: "portfolio projects work examples showcase case studies",
    text: "The case studies cover security auditing, network analysis, Linux permissions, SQL filtering, vulnerability assessment, incident response and Python automation.", view: "Projects" },
];

const tokenize = (input: string) => (input.toLowerCase().match(/[a-z0-9]+/g) ?? [])
  .filter(word => !/^(a|an|in|on|i|the|is|how|have|are|of|at|to|his|he|what|where|what's|with|tell|me|can|which|has|does|for|show|you|your|jothish|gandham|any|do|did|and|s)$/.test(word))
  .map(word => word.replace(/s$/, ""));

// Nearest-neighbor retrieval over public portfolio records, weighted by
// inverse document frequency so specific tools outweigh general terms.
export function portfolioIndex(labs: boolean) {
  const records: Answer[] = [
    ...profile,
    ...(labs ? independentProjects.map((p,i): Answer => ({
      title: p.title, topics: p.technologies.join(" ") + (i ? " incident investigation response evidence alert triage soc lab" : " hardening firewall ssh ubuntu lab"),
      text: p.outcome, href: p.caseStudy ?? p.githubUrl, view: i ? "Replay" : "Network",
    })) : []),
    ...projects.map((p): Answer => ({
      title: p.title, topics: [...p.technologies,...p.skills].join(" "), text: p.description, href: courseUrl(p.id), view: "Projects",
    })),
    ...googleSpecializations.map((c): Answer => ({
      title: c.title, topics: c.highlights.join(" "), text: c.professionalCertificate.overview, href: c.credlyBadge.badgeUrl, view: "Badges",
    })),
  ];
  const docs = records.map(record => ({
    record, terms: new Set(tokenize(record.title + " " + record.topics)), body: new Set(tokenize(record.text)),
  }));
  return (question: string) => {
    const words = [...new Set(tokenize(question))];
    if (!words.length && /jothish|gandham/i.test(question)) return [profile[0]];
    const weights = words.map(word => Math.log(1 + docs.length / (1 + docs.filter(d => d.terms.has(word) || d.body.has(word)).length)));
    return docs.map(({record,terms,body}) => ({
      record,
      score: words.reduce((n,word,i) => n + weights[i] * (terms.has(word) ? 3 : body.has(word) ? 1 : 0), 0),
    })).filter(item => item.score > 0).sort((a,b) => b.score-a.score).slice(0,3).map(item => item.record);
  };
}

interface BrowserModel {
  availability(): Promise<string>;
  create(options: { signal: AbortSignal }): Promise<{
    prompt(text: string, options: { signal: AbortSignal }): Promise<string>;
    destroy(): void;
  }>;
}

// Constrain the optional device model to selecting a record. No generated
// qualifications, external requests, or automatic model downloads.
export async function chooseAnswer(question: string, matches: Answer[], signal: AbortSignal) {
  const model = (window as Window & { LanguageModel?: BrowserModel }).LanguageModel;
  if (model && matches.length > 1 && await model.availability() === "available") {
    const session = await model.create({signal});
    try {
      const choice = await session.prompt(
        "Select the best portfolio answer for the question. Reply with only its zero-based index. " +
        JSON.stringify({ question, answers: matches.map(({title,text},index) => ({index,title,text})) }), {signal});
      const index = Number(choice.trim());
      if (/^[0-2]$/.test(choice.trim()) && matches[index]) return matches[index];
    } finally {
      session.destroy();
    }
  }
}
