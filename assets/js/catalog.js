// Single source of truth for the home grid, search, related links and prev/next.
window.CATEGORIES = [
  { id: "pm", name: "Project management", blurb: "Planning, staffing and delivering work." },
  { id: "bc", name: "Business communication", blurb: "Getting messages and decisions across." },
  { id: "sw", name: "Software development", blurb: "Designing and evolving systems." },
  { id: "de", name: "Data engineering", blurb: "Moving, modelling and computing on data." },
  { id: "ds", name: "Data science", blurb: "Modelling, measuring and learning from data." }
];

// Glyphs are drawn in a 56x56 box with currentColor.
window.CATALOG = [
  {
    slug: "project-triangle", cat: "pm", title: "Project management triangle",
    summary: "Scope, time and cost are linked. Fix one and changing another forces the third to move.",
    factors: ["Scope", "Time", "Cost"], related: ["brooks-law", "technical-debt", "cost-of-quality"],
    glyph: '<path d="M28 8 50 46H6Z" fill="currentColor" fill-opacity=".12" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><circle cx="28" cy="8" r="4" fill="currentColor"/><circle cx="50" cy="46" r="4" fill="currentColor"/><circle cx="6" cy="46" r="4" fill="currentColor"/>'
  },
  {
    slug: "brooks-law", cat: "pm", title: "Brooks's law",
    summary: "Adding people to a late project can make it later, because coordination grows faster than headcount.",
    factors: ["Team size", "Coordination", "Delivery speed"], related: ["project-triangle", "monolith-microservices", "utilization-flow"],
    glyph: '<g stroke="currentColor" stroke-width="1.6" opacity=".55"><path d="M28 8 48 22 41 46 15 46 8 22Z M28 8 41 46 M28 8 15 46 M8 22 48 22 M8 22 41 46 M48 22 15 46"/></g><g fill="currentColor"><circle cx="28" cy="8" r="4.5"/><circle cx="48" cy="22" r="4.5"/><circle cx="41" cy="46" r="4.5"/><circle cx="15" cy="46" r="4.5"/><circle cx="8" cy="22" r="4.5"/></g>'
  },
  {
    slug: "utilization-flow", cat: "pm", title: "Utilization vs. flow",
    summary: "Keeping everyone 100% busy makes queues, and waiting time, explode.",
    factors: ["Utilization", "Wait time", "Responsiveness"], related: ["brooks-law", "wip-focus", "sustainable-pace"],
    glyph: '<path d="M6 48h44" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/><path d="M8 44C24 42 34 36 40 22 43 15 45 10 46 6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><g fill="currentColor" opacity=".35"><rect x="8" y="30" width="7" height="7" rx="1.5"/><rect x="17" y="30" width="7" height="7" rx="1.5"/><rect x="8" y="21" width="7" height="7" rx="1.5"/></g>'
  },
  {
    slug: "specialist-generalist", cat: "pm", title: "Specialist vs. generalist",
    summary: "Specialists are faster at their own kind of work. Generalists keep work flowing when demand shifts or someone is away.",
    factors: ["Depth", "Flexibility", "Resilience"], related: ["utilization-flow", "brooks-law", "control-autonomy"],
    glyph: '<path d="M8 12h40M28 12v38" stroke="currentColor" stroke-width="6" stroke-linecap="round"/><path d="M8 12v8M48 12v8" stroke="currentColor" stroke-width="3" stroke-linecap="round" opacity=".5"/>'
  },
  {
    slug: "batch-size", cat: "pm", title: "Batch size: setup cost vs. holding cost",
    summary: "Big batches spread the fixed cost of each release, but finished work waits longer. The total cost is lowest in between.",
    factors: ["Setup cost", "Holding cost", "Batch size"], related: ["utilization-flow", "cost-of-delay", "batch-streaming"],
    glyph: '<path d="M6 8C12 52 44 52 50 8" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M6 8C8 26 14 36 18 40M50 8C48 26 42 36 38 40" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 6" opacity=".5"/><circle cx="28" cy="43" r="4.5" fill="currentColor"/>'
  },
  {
    slug: "wip-focus", cat: "pm", title: "Parallel work vs. focus (WIP limits)",
    summary: "Starting more things at once feels productive, but every switch costs time and delays all of them. Limiting work in progress finishes more, sooner.",
    factors: ["Tasks in flight", "Context switching", "Cycle time"], related: ["utilization-flow", "sustainable-pace", "safety-buffers"],
    glyph: '<g fill="currentColor" fill-opacity=".15" stroke="currentColor" stroke-width="2.5"><rect x="8" y="30" width="40" height="8" rx="2.5"/><rect x="8" y="41" width="40" height="8" rx="2.5"/></g><rect x="8" y="14" width="40" height="8" rx="2.5" fill="none" stroke="currentColor" stroke-width="2.5" stroke-dasharray="4 4" opacity=".5"/><path d="M4 26h48" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>'
  },
  {
    slug: "commit-optionality", cat: "pm", title: "Commit early vs. keep options open",
    summary: "Waiting gives better information but costs time. How long to wait depends on how expensive it is to undo the decision.",
    factors: ["Information", "Cost of delay", "Reversibility"], related: ["speed-consensus", "early-accurate", "estimate-accuracy"],
    glyph: '<rect x="12" y="6" width="26" height="44" rx="3" fill="currentColor" fill-opacity=".1" stroke="currentColor" stroke-width="2.5"/><path d="M38 6 52 12v38L38 50Z" fill="currentColor" fill-opacity=".3" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/><circle cx="46" cy="30" r="2" fill="currentColor"/>'
  },
  {
    slug: "safety-buffers", cat: "pm", title: "Safety buffers: padding every task vs. pooling one buffer",
    summary: "Padding each task adds up and gets used up. One shared buffer protects the same deadline with far fewer days, if it is guarded.",
    factors: ["Padding inside tasks", "Pooled buffer", "Tasks in the chain"], related: ["project-triangle", "utilization-flow", "inside-outside-view"],
    glyph: '<g fill="currentColor"><rect x="4" y="10" width="8" height="11" rx="2"/><rect x="12" y="10" width="6" height="11" rx="2" opacity=".3"/><rect x="20" y="10" width="8" height="11" rx="2"/><rect x="28" y="10" width="6" height="11" rx="2" opacity=".3"/><rect x="36" y="10" width="8" height="11" rx="2"/><rect x="44" y="10" width="6" height="11" rx="2" opacity=".3"/><rect x="4" y="34" width="8" height="11" rx="2"/><rect x="14" y="34" width="8" height="11" rx="2"/><rect x="24" y="34" width="8" height="11" rx="2"/><rect x="34" y="34" width="9" height="11" rx="2" opacity=".3"/></g>'
  },
  {
    slug: "control-autonomy", cat: "pm", title: "Control vs. autonomy (delegation)",
    summary: "Reviewing more catches more mistakes but makes everything wait. The right level of oversight depends on experience and the cost of errors.",
    factors: ["Oversight", "Speed", "Mistakes"], related: ["speed-consensus", "specialist-generalist", "span-of-control"],
    glyph: '<rect x="6" y="14" width="44" height="28" rx="14" fill="none" stroke="currentColor" stroke-width="2.5" stroke-dasharray="3 4"/><path d="M12 28h32" stroke="currentColor" stroke-width="3" stroke-linecap="round" opacity=".4"/><circle cx="22" cy="28" r="7" fill="currentColor"/>'
  },
  {
    slug: "cost-of-delay", cat: "pm", title: "Cost of delay: value vs. job size (WSJF)",
    summary: "Every week a job waits, its value leaks away. Ordering work by cost of delay divided by duration loses the least.",
    factors: ["Cost of delay", "Duration", "Order"], related: ["batch-size", "freshness-cost", "commit-optionality"],
    glyph: '<path d="M6 10H20V22H32V34H44V46H6Z" fill="currentColor" fill-opacity=".18"/><path d="M6 10H20V22H32V34H44V46" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="M6 48h44M6 48V8" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity=".5"/>'
  },
  {
    slug: "cost-of-quality", cat: "pm", title: "Prevention vs. failure (cost of quality)",
    summary: "Spending on reviews and testing prevents failures that cost far more later, up to the point where each extra check costs more than it saves.",
    factors: ["Prevention", "Failure cost", "Total cost"], related: ["technical-debt", "test-coverage", "project-triangle"],
    glyph: '<path d="M6 48h44M6 48V8" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity=".5"/><path d="M10 10C14 36 22 42 28 42S42 36 48 14" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><circle cx="28" cy="42" r="4.5" fill="currentColor"/>'
  },
  {
    slug: "span-of-control", cat: "pm", title: "Span of control: wide vs. narrow",
    summary: "More reports per manager means fewer layers and faster decisions, but less time for each person. The right span depends on how much support people need.",
    factors: ["Reports per manager", "Layers", "Support"], related: ["control-autonomy", "brooks-law", "specialist-generalist"],
    glyph: '<g stroke="currentColor" stroke-width="2" opacity=".5"><path d="M28 14 7 42M28 14 17.5 42M28 14 28 42M28 14 38.5 42M28 14 49 42"/></g><circle cx="28" cy="12" r="6" fill="currentColor"/><g fill="currentColor" opacity=".55"><circle cx="7" cy="44" r="4"/><circle cx="17.5" cy="44" r="4"/><circle cx="28" cy="44" r="4"/><circle cx="38.5" cy="44" r="4"/><circle cx="49" cy="44" r="4"/></g>'
  },
  {
    slug: "estimate-accuracy", cat: "pm", title: "Estimating early vs. estimating accurately (cone of uncertainty)",
    summary: "The earlier you must commit to a date, the less you know. Estimates narrow as unknowns are resolved, but only if someone resolves them.",
    factors: ["Time spent learning", "Estimate range", "Commitment date"], related: ["commit-optionality", "safety-buffers", "cost-of-delay"],
    glyph: '<path d="M6 8 50 28 6 48Z" fill="currentColor" fill-opacity=".15" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/><path d="M6 28H50" stroke="currentColor" stroke-width="2" stroke-dasharray="3 3"/><circle cx="50" cy="28" r="4.5" fill="currentColor"/>'
  },
  {
    slug: "sustainable-pace", cat: "pm", title: "Overtime vs. sustainable pace",
    summary: "Extra hours add output at first, then less and less, while fatigue compounds. Overtime is a loan repaid in errors and attrition.",
    factors: ["Hours", "Output", "Fatigue"], related: ["utilization-flow", "wip-focus", "technical-debt"],
    glyph: '<path d="M6 48H50" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" opacity=".5"/><path d="M8 44C20 30 28 14 36 12 42 11 46 20 50 34" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><circle cx="36" cy="12" r="4.5" fill="currentColor"/>'
  },
  {
    slug: "inside-outside-view", cat: "pm", title: "Inside view vs. outside view (planning fallacy)",
    summary: "A plan built from this project's details feels precise but ignores how similar projects went. Start from the base rate, then adjust for what is truly different.",
    factors: ["Specific detail", "Base rates", "Forecast error"], related: ["safety-buffers", "estimate-accuracy", "proxy-metrics"],
    glyph: '<circle cx="28" cy="28" r="22" fill="none" stroke="currentColor" stroke-width="2.5" stroke-dasharray="3 4" opacity=".6"/><g fill="currentColor" opacity=".4"><circle cx="14" cy="18" r="3"/><circle cx="42" cy="20" r="3"/><circle cx="40" cy="42" r="3"/><circle cx="16" cy="40" r="3"/></g><circle cx="28" cy="28" r="7" fill="currentColor"/>'
  },
  {
    slug: "brevity-completeness", cat: "bc", title: "Brevity vs. completeness",
    summary: "Each extra paragraph adds coverage and loses readers. The best message is as short as the audience allows.",
    factors: ["Length", "Coverage", "Attention"], related: ["candour-diplomacy", "answer-first", "data-story"],
    glyph: '<rect x="8" y="6" width="40" height="44" rx="4" fill="currentColor" fill-opacity=".1" stroke="currentColor" stroke-width="2.5"/><path d="M15 16h26M15 24h26M15 32h18" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M15 40h10" stroke="currentColor" stroke-width="3" stroke-linecap="round" opacity=".35"/>'
  },
  {
    slug: "speed-consensus", cat: "bc", title: "Speed vs. consensus",
    summary: "Involving more people builds buy-in but slows the decision. Match inclusion to how reversible the choice is.",
    factors: ["Stakeholders", "Buy-in", "Decision time"], related: ["meeting-size", "candour-diplomacy", "commit-optionality"],
    glyph: '<circle cx="28" cy="28" r="9" fill="currentColor"/><g fill="currentColor" opacity=".45"><circle cx="28" cy="7" r="5"/><circle cx="48" cy="22" r="5"/><circle cx="41" cy="46" r="5"/><circle cx="15" cy="46" r="5"/><circle cx="8" cy="22" r="5"/></g>'
  },
  {
    slug: "candour-diplomacy", cat: "bc", title: "Candour vs. diplomacy",
    summary: "Direct feedback is clear but can strain trust. Caring about the person lets you be direct without damage.",
    factors: ["Directness", "Care", "Clarity"], related: ["tell-ask", "transparency-confidentiality", "claim-create"],
    glyph: '<rect x="6" y="6" width="44" height="44" rx="4" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M28 6v44M6 28h44" stroke="currentColor" stroke-width="2" opacity=".45"/><rect x="28" y="6" width="22" height="22" fill="currentColor" fill-opacity=".2"/><circle cx="40" cy="16" r="5" fill="currentColor"/>'
  },
  {
    slug: "sync-async", cat: "bc", title: "Synchronous vs. asynchronous",
    summary: "Live conversation settles ambiguity fast but needs everyone's attention at once. Writing protects focus but is slower to resolve.",
    factors: ["Immediacy", "Focus", "Record"], related: ["brevity-completeness", "reach-relevance", "meeting-size"],
    glyph: '<path d="M5 8h28a3 3 0 0 1 3 3v15a3 3 0 0 1-3 3H15l-8 8v-8H5a3 3 0 0 1-3-3V11a3 3 0 0 1 3-3Z" fill="currentColor" fill-opacity=".15" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" transform="translate(1 0)"/><path d="M22 32h26a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3h-3v7l-8-7H22a3 3 0 0 1-3-3V35a3 3 0 0 1 3-3Z" fill="none" stroke="currentColor" stroke-width="2.5" stroke-dasharray="4 4" stroke-linejoin="round" transform="translate(0 -4) scale(.9) translate(3 4)"/>'
  },
  {
    slug: "claim-create", cat: "bc", title: "Claiming vs. creating value",
    summary: "Sharing information grows the pie but exposes you. Pushing hard for your share shrinks the pie and the chance of a deal.",
    factors: ["Value created", "Your share", "Chance of a deal"], related: ["candour-diplomacy", "speed-consensus", "brevity-completeness"],
    glyph: '<circle cx="28" cy="28" r="23" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="3 4" opacity=".45"/><circle cx="28" cy="28" r="17" fill="currentColor" fill-opacity=".12" stroke="currentColor" stroke-width="2.5"/><path d="M28 28V11a17 17 0 0 1 17 17Z" fill="currentColor"/>'
  },
  {
    slug: "jargon-plain-language", cat: "bc", title: "Precision vs. plain language",
    summary: "Technical terms are exact, but only to readers who know them. The right level depends on who is reading.",
    factors: ["Precision", "Comprehension", "Audience"], related: ["brevity-completeness", "candour-diplomacy", "repetition-fatigue"],
    glyph: '<path d="M18 8c-6 0-6 4-6 8v5c0 4-3 5-5 7 2 2 5 3 5 7v5c0 4 0 8 6 8M38 8c6 0 6 4 6 8v5c0 4 3 5 5 7-2 2-5 3-5 7v5c0 4 0 8-6 8" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="28" cy="28" r="4" fill="currentColor"/>'
  },
  {
    slug: "reach-relevance", cat: "bc", title: "Reach vs. relevance (broadcast vs. targeted)",
    summary: "Sending to everyone misses nobody but spends everyone's attention. Targeting protects attention if you know who needs to know.",
    factors: ["Reach", "Relevance", "Attention"], related: ["brevity-completeness", "sync-async", "repetition-fatigue"],
    glyph: '<g fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="28" cy="28" r="22" opacity=".35"/><circle cx="28" cy="28" r="14" opacity=".65"/><circle cx="28" cy="28" r="6"/></g><circle cx="28" cy="28" r="2.5" fill="currentColor"/><g fill="currentColor" opacity=".4"><circle cx="6" cy="10" r="2.5"/><circle cx="50" cy="8" r="2.5"/><circle cx="52" cy="48" r="2.5"/><circle cx="5" cy="46" r="2.5"/></g>'
  },
  {
    slug: "repetition-fatigue", cat: "bc", title: "Repetition vs. fatigue",
    summary: "Said once, a message is easily missed. Said too often in the same words, it is tuned out. Varying the delivery moves the sweet spot.",
    factors: ["Repetition", "Understanding", "Fatigue"], related: ["brevity-completeness", "reach-relevance", "jargon-plain-language"],
    glyph: '<circle cx="10" cy="28" r="5" fill="currentColor"/><g fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M22 20a11 11 0 0 1 0 16"/><path d="M30 14a19 19 0 0 1 0 28" opacity=".6"/><path d="M38 8a27 27 0 0 1 0 40" opacity=".3"/></g>'
  },
  {
    slug: "tell-ask", cat: "bc", title: "Telling vs. asking",
    summary: "Telling is fast and clear but teaches you nothing. Asking brings in information and buy-in but can leave people unsure what you think.",
    factors: ["Telling (advocacy)", "Asking (inquiry)", "Buy-in"], related: ["candour-diplomacy", "speed-consensus", "answer-first"],
    glyph: '<path d="M14 8v24" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><circle cx="14" cy="44" r="3.5" fill="currentColor"/><path d="M32 20a8 8 0 1 1 12 7c-3 2-4 3-4 7" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" opacity=".6"/><circle cx="40" cy="44" r="3.5" fill="currentColor" opacity=".6"/>'
  },
  {
    slug: "early-accurate", cat: "bc", title: "Early vs. accurate updates",
    summary: "Warn early and people can act, but you may be wrong. Wait until you're sure and it's too late. A stated confidence level lets you speak early.",
    factors: ["Timing", "Certainty", "Room to react"], related: ["confidence-hedging", "brevity-completeness", "commit-optionality"],
    glyph: '<path d="M6 42h44" stroke="currentColor" stroke-width="3" stroke-linecap="round" opacity=".45"/><path d="M18 42V10l18 6-18 6" fill="currentColor" fill-opacity=".2" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><rect x="45" y="34" width="6" height="16" rx="1.5" fill="currentColor"/>'
  },
  {
    slug: "data-story", cat: "bc", title: "Data vs. story",
    summary: "Numbers make a case credible; stories make it memorable. The right mix depends on the audience.",
    factors: ["Evidence", "Memorability", "Audience"], related: ["jargon-plain-language", "brevity-completeness", "answer-first"],
    glyph: '<g fill="currentColor" opacity=".5"><rect x="6" y="32" width="7" height="16" rx="1.5"/><rect x="16" y="22" width="7" height="26" rx="1.5"/><rect x="26" y="28" width="7" height="20" rx="1.5"/></g><circle cx="43" cy="18" r="6" fill="currentColor"/><path d="M33 48c0-9 4.5-15 10-15s10 6 10 15Z" fill="currentColor"/>'
  },
  {
    slug: "confidence-hedging", cat: "bc", title: "Confidence vs. hedging",
    summary: "Sounding certain gets action until misses add up; hedging everything gets ignored. Influence lasts when stated confidence matches your track record.",
    factors: ["Stated confidence", "Accuracy", "Trust"], related: ["early-accurate", "candour-diplomacy", "tell-ask"],
    glyph: '<path d="M8 40a20 20 0 0 1 40 0" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" opacity=".45"/><path d="M28 40 40 22" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/><circle cx="28" cy="40" r="4.5" fill="currentColor"/><path d="M8 48h40" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity=".3"/>'
  },
  {
    slug: "meeting-size", cat: "bc", title: "Inclusion vs. efficiency (meeting size)",
    summary: "Every extra attendee adds buy-in and perspective, and takes away airtime and speed. Decisions slow down well before the room feels full.",
    factors: ["Attendees", "Buy-in", "Decision speed"], related: ["speed-consensus", "sync-async", "brooks-law"],
    glyph: '<ellipse cx="28" cy="28" rx="13" ry="8" fill="currentColor" fill-opacity=".15" stroke="currentColor" stroke-width="2.5"/><g fill="currentColor"><circle cx="28" cy="9" r="4.5"/><circle cx="28" cy="47" r="4.5"/><circle cx="8" cy="28" r="4.5"/><circle cx="48" cy="28" r="4.5"/><circle cx="12" cy="13" r="4" opacity=".5"/><circle cx="44" cy="43" r="4" opacity=".5"/></g>'
  },
  {
    slug: "answer-first", cat: "bc", title: "Answer first vs. context first",
    summary: "Leading with the conclusion respects a busy reader's attention. A skeptical reader may need the reasoning before they will accept it.",
    factors: ["Attention", "Understanding", "Audience trust"], related: ["brevity-completeness", "tell-ask", "data-story"],
    glyph: '<rect x="8" y="8" width="40" height="9" rx="3" fill="currentColor"/><g fill="currentColor" opacity=".4"><rect x="8" y="23" width="40" height="5" rx="2"/><rect x="8" y="33" width="32" height="5" rx="2"/><rect x="8" y="43" width="24" height="5" rx="2"/></g>'
  },
  {
    slug: "transparency-confidentiality", cat: "bc", title: "Transparency vs. confidentiality",
    summary: "Sharing more builds trust and alignment, with diminishing returns. It also raises the odds of harm, noise and leaks, which rise faster for sensitive information.",
    factors: ["Shared", "Trust", "Risk of harm"], related: ["candour-diplomacy", "claim-create", "security-usability"],
    glyph: '<rect x="8" y="10" width="40" height="36" rx="5" fill="none" stroke="currentColor" stroke-width="3"/><path d="M28 10h15a5 5 0 0 1 5 5v26a5 5 0 0 1-5 5H28Z" fill="currentColor" opacity=".6"/>'
  },
  {
    slug: "technical-debt", cat: "sw", title: "Technical debt",
    summary: "Shortcuts buy speed today and charge interest later. Every future change gets slower.",
    factors: ["Speed now", "Speed later", "Quality"], related: ["flexibility-simplicity", "project-triangle", "test-coverage"],
    glyph: '<path d="M6 48h44M6 48V8" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity=".5"/><path d="M8 44 48 12" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M8 44C16 26 26 20 48 22" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="4 4" stroke-linecap="round" opacity=".6"/>'
  },
  {
    slug: "cap-theorem", cat: "sw", title: "CAP theorem",
    summary: "When the network splits, a distributed system must choose between consistent answers and always answering.",
    factors: ["Consistency", "Availability", "Partition tolerance"], related: ["normalization", "quorum-consistency", "partitioning"],
    glyph: '<circle cx="14" cy="28" r="9" fill="currentColor" fill-opacity=".15" stroke="currentColor" stroke-width="3"/><circle cx="42" cy="28" r="9" fill="currentColor" fill-opacity=".15" stroke="currentColor" stroke-width="3"/><path d="M23 28h6M33 28h0" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M27 20 31 36" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>'
  },
  {
    slug: "flexibility-simplicity", cat: "sw", title: "Flexibility vs. simplicity",
    summary: "Each abstraction makes the change you predicted cheaper and every other change harder to understand.",
    factors: ["Abstraction", "Planned change", "Comprehension"], related: ["technical-debt", "duplication-abstraction", "brevity-completeness"],
    glyph: '<g stroke="currentColor" stroke-width="2.5" fill="currentColor" fill-opacity=".1"><rect x="10" y="6" width="36" height="9" rx="2.5"/><rect x="14" y="19" width="28" height="9" rx="2.5"/><rect x="18" y="32" width="20" height="9" rx="2.5"/></g><rect x="23" y="45" width="10" height="7" rx="2" fill="currentColor"/>'
  },
  {
    slug: "time-space", cat: "sw", title: "Time vs. space (caching)",
    summary: "Spend memory to remember answers and skip the recomputation. Each extra byte of cache helps less than the last.",
    factors: ["Memory", "Compute time", "Freshness"], related: ["exact-approximate", "normalization", "latency-throughput"],
    glyph: '<circle cx="24" cy="24" r="17" fill="currentColor" fill-opacity=".12" stroke="currentColor" stroke-width="3"/><path d="M24 13v11l7 4" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><rect x="34" y="34" width="17" height="15" rx="3" fill="currentColor"/>'
  },
  {
    slug: "monolith-microservices", cat: "sw", title: "Monolith vs. microservices",
    summary: "Splitting a system lets teams ship independently, but turns function calls into network calls and adds more to operate.",
    factors: ["Team autonomy", "Operational complexity", "Coordination"], related: ["brooks-law", "flexibility-simplicity", "retries-load"],
    glyph: '<rect x="4" y="10" width="22" height="36" rx="3" fill="currentColor" fill-opacity=".15" stroke="currentColor" stroke-width="2.5"/><g fill="currentColor"><rect x="33" y="8" width="9" height="9" rx="2"/><rect x="45" y="8" width="9" height="9" rx="2" opacity=".6"/><rect x="33" y="24" width="9" height="9" rx="2" opacity=".6"/><rect x="45" y="24" width="9" height="9" rx="2"/><rect x="33" y="40" width="9" height="9" rx="2"/><rect x="45" y="40" width="9" height="9" rx="2" opacity=".6"/></g>'
  },
  {
    slug: "latency-throughput", cat: "sw", title: "Latency vs. throughput",
    summary: "Batching shares fixed overhead and lets a system do more per second, but every item waits for its batch.",
    factors: ["Latency", "Throughput", "Batch size"], related: ["retries-load", "utilization-flow", "timeouts"],
    glyph: '<rect x="4" y="16" width="48" height="24" rx="12" fill="currentColor" fill-opacity=".1" stroke="currentColor" stroke-width="2.5"/><g fill="currentColor"><circle cx="16" cy="28" r="3.5"/><circle cx="26" cy="28" r="3.5"/><circle cx="36" cy="28" r="3.5" opacity=".6"/><circle cx="46" cy="28" r="3.5" opacity=".3"/></g><path d="M20 8h16M20 48h16" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" opacity=".5"/>'
  },
  {
    slug: "quorum-consistency", cat: "sw", title: "Consistency vs. latency (quorums)",
    summary: "Even with no failures, waiting for more replicas gives fresher reads but slower answers.",
    factors: ["Consistency", "Latency", "Replicas"], related: ["cap-theorem", "optimistic-pessimistic", "replication-durability"],
    glyph: '<g fill="currentColor"><circle cx="7" cy="16" r="4.5"/><circle cx="17.5" cy="16" r="4.5"/><circle cx="28" cy="16" r="4.5"/><circle cx="38.5" cy="16" r="4.5" opacity=".3"/><circle cx="49" cy="16" r="4.5" opacity=".3"/></g><path d="M5 30h24" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M27 40h24" stroke="currentColor" stroke-width="3" stroke-linecap="round" opacity=".55"/><path d="M28 24v22" stroke="currentColor" stroke-width="2" stroke-dasharray="3 3"/>'
  },
  {
    slug: "optimistic-pessimistic", cat: "sw", title: "Optimistic vs. pessimistic locking",
    summary: "Locking first is safe but makes everyone pay. Checking at the end is cheap when clashes are rare and wasteful when they're common.",
    factors: ["Lock overhead", "Retries", "Contention"], related: ["quorum-consistency", "cap-theorem", "latency-throughput"],
    glyph: '<rect x="12" y="26" width="32" height="24" rx="4" fill="currentColor" fill-opacity=".15" stroke="currentColor" stroke-width="2.5"/><path d="M19 26v-7a9 9 0 0 1 18 0v7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><circle cx="28" cy="36" r="3" fill="currentColor"/><path d="M28 38v5" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>'
  },
  {
    slug: "build-buy", cat: "sw", title: "Build vs. buy",
    summary: "Buying is cheap to start and keeps costing as your needs drift from the product. Building costs up front and in upkeep. The break-even depends on fit, horizon and overruns.",
    factors: ["Upfront cost", "Ongoing cost", "Fit"], related: ["technical-debt", "monolith-microservices", "project-triangle"],
    glyph: '<path d="M6 12 50 28" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M6 44 50 14" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" opacity=".55"/><circle cx="36.6" cy="23" r="5" fill="currentColor"/>'
  },
  {
    slug: "retries-load", cat: "sw", title: "Retries: resilience vs. load amplification",
    summary: "Retrying hides brief failures from users. When a backend is already struggling, retries multiply its load and can turn a slowdown into an outage.",
    factors: ["Resilience", "Load amplification", "Failure rate"], related: ["latency-throughput", "timeouts", "capacity-headroom"],
    glyph: '<path d="M44 20a17 17 0 1 0 3 12" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/><path d="M46 8v14H32" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="28" cy="30" r="4" fill="currentColor"/>'
  },
  {
    slug: "duplication-abstraction", cat: "sw", title: "Duplication vs. the wrong abstraction",
    summary: "Shared code means one place to change, until the callers' needs diverge and it fills with flags. Duplication can be cheaper than the wrong abstraction.",
    factors: ["Duplication", "Shared code", "Divergence"], related: ["flexibility-simplicity", "technical-debt", "monolith-microservices"],
    glyph: '<rect x="14" y="6" width="28" height="14" rx="3" fill="currentColor"/><g stroke="currentColor" stroke-width="2" opacity=".5"><path d="M28 20 10 36M28 20v16M28 20l18 16"/></g><g fill="currentColor" fill-opacity=".2" stroke="currentColor" stroke-width="2.5"><rect x="3" y="36" width="14" height="14" rx="2.5"/><rect x="21" y="36" width="14" height="14" rx="2.5"/><rect x="39" y="36" width="14" height="14" rx="2.5"/></g>'
  },
  {
    slug: "test-coverage", cat: "sw", title: "Test coverage: confidence vs. cost",
    summary: "The first tests catch the most bugs for the least effort. The last few percent cost the most and catch the least, and even 100% isn't proof.",
    factors: ["Coverage", "Bugs caught", "Test effort"], related: ["proxy-metrics", "observability-sampling", "technical-debt"],
    glyph: '<rect x="8" y="6" width="40" height="44" rx="4" fill="none" stroke="currentColor" stroke-width="2.5"/><g stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M24 16h16M24 28h16"/><path d="M24 40h16" opacity=".3"/></g><g fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M13 16l2.5 2.5L19 14M13 28l2.5 2.5L19 26"/></g>'
  },
  {
    slug: "security-usability", cat: "sw", title: "Security vs. usability",
    summary: "Each control adds protection and friction. Too much friction and people work around it, so real security falls as the rules get stricter.",
    factors: ["Protection", "Friction", "Workarounds"], related: ["flexibility-simplicity", "privacy-utility", "transparency-confidentiality"],
    glyph: '<path d="M18 24v-6a10 10 0 0 1 20 0v6" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/><rect x="11" y="24" width="34" height="26" rx="4" fill="currentColor" fill-opacity=".18" stroke="currentColor" stroke-width="2.5"/><circle cx="28" cy="35" r="4" fill="currentColor"/><path d="M28 38v6" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>'
  },
  {
    slug: "timeouts", cat: "sw", title: "Timeouts: failing fast vs. waiting for a slow success",
    summary: "A short timeout frees resources quickly but abandons requests that would have succeeded. A long one waits on calls that were never going to.",
    factors: ["Timeout", "Success rate", "Held resources"], related: ["retries-load", "latency-throughput", "cap-theorem"],
    glyph: '<circle cx="28" cy="31" r="19" fill="none" stroke="currentColor" stroke-width="3"/><path d="M28 31V19M28 31 37 37M22 6h12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>'
  },
  {
    slug: "observability-sampling", cat: "sw", title: "Observability: detail vs. cost (trace sampling)",
    summary: "Keeping every trace is expensive, and keeping a fraction risks missing the rare failure you needed. Smarter sampling decides after it knows what happened.",
    factors: ["Sample rate", "Cost", "Chance of catching rare errors"], related: ["compression-speed", "test-coverage", "exact-approximate"],
    glyph: '<path d="M6 10h44L34 30V48L22 42V30Z" fill="currentColor" fill-opacity=".15" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><g fill="currentColor"><circle cx="16" cy="19" r="2.5"/><circle cx="28" cy="16" r="2.5"/><circle cx="40" cy="19" r="2.5"/></g>'
  },
  {
    slug: "capacity-headroom", cat: "sw", title: "Capacity headroom: idle cost vs. burst protection",
    summary: "Spare capacity costs money every hour and saves you on the worst ones. Autoscaling cuts the idle cost but reacts after the spike has started.",
    factors: ["Headroom", "Cost", "Overload risk"], related: ["utilization-flow", "latency-throughput", "retries-load"],
    glyph: '<rect x="12" y="8" width="32" height="40" rx="5" fill="none" stroke="currentColor" stroke-width="3"/><path d="M12 29h32v14a5 5 0 0 1-5 5H17a5 5 0 0 1-5-5Z" fill="currentColor" opacity=".55"/><path d="M6 17h44" stroke="currentColor" stroke-width="2" stroke-dasharray="3 3"/>'
  },
  {
    slug: "batch-streaming", cat: "de", title: "Batch vs. streaming",
    summary: "Fresher data costs more to run and is harder to get right.",
    factors: ["Latency", "Cost", "Complexity"], related: ["freshness-cost", "delivery-guarantees", "watermarks-late-data"],
    glyph: '<g fill="currentColor"><circle cx="8" cy="16" r="3"/><circle cx="18" cy="16" r="3"/><circle cx="28" cy="16" r="3"/><circle cx="38" cy="16" r="3"/><circle cx="48" cy="16" r="3"/></g><path d="M8 32h40l-4 16H12Z" fill="currentColor" fill-opacity=".15" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/><g fill="currentColor" opacity=".6"><circle cx="20" cy="41" r="3"/><circle cx="28" cy="41" r="3"/><circle cx="36" cy="41" r="3"/></g>'
  },
  {
    slug: "normalization", cat: "de", title: "Normalization vs. denormalization",
    summary: "Store each fact once and keep it consistent, or copy it where it's read and get fast reads.",
    factors: ["Write integrity", "Read speed", "Storage"], related: ["row-column", "cap-theorem", "schema-write-read"],
    glyph: '<g stroke="currentColor" stroke-width="2.5" fill="currentColor" fill-opacity=".1"><rect x="4" y="8" width="18" height="16" rx="2.5"/><rect x="34" y="8" width="18" height="16" rx="2.5"/><rect x="10" y="34" width="36" height="16" rx="2.5"/></g><path d="M13 24v10M43 24v10" stroke="currentColor" stroke-width="2.5"/>'
  },
  {
    slug: "exact-approximate", cat: "de", title: "Exact vs. approximate",
    summary: "More data buys more precision, but with diminishing returns. 4× the compute only halves the error.",
    factors: ["Accuracy", "Compute", "Speed"], related: ["batch-streaming", "bias-variance", "privacy-utility"],
    glyph: '<path d="M6 30h44" stroke="currentColor" stroke-width="2" opacity=".4"/><rect x="14" y="22" width="28" height="16" rx="3" fill="currentColor" fill-opacity=".15"/><path d="M28 14v32" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><circle cx="28" cy="30" r="4.5" fill="currentColor"/>'
  },
  {
    slug: "schema-write-read", cat: "de", title: "Schema-on-write vs. schema-on-read",
    summary: "Validate before storing and consumers get clean data. Store raw and shape it later and you stay flexible, but every reader pays.",
    factors: ["Upfront rigour", "Flexibility", "Data quality"], related: ["normalization", "batch-streaming", "quality-gates"],
    glyph: '<path d="M6 8h44L34 28v16l-12 6V28Z" fill="currentColor" fill-opacity=".12" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="M20 15h16" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" opacity=".6"/>'
  },
  {
    slug: "row-column", cat: "de", title: "Row vs. column storage",
    summary: "Storing each record together makes single-record work fast. Storing each column together makes scanning a few columns fast.",
    factors: ["Point lookups", "Scan speed", "Write cost"], related: ["normalization", "compression-speed", "index-read-write"],
    glyph: '<g fill="currentColor" fill-opacity=".18" stroke="currentColor" stroke-width="2"><rect x="3" y="12" width="22" height="32" rx="2.5"/><rect x="31" y="12" width="22" height="32" rx="2.5"/></g><rect x="5" y="19" width="18" height="6" rx="1.5" fill="currentColor"/><rect x="38" y="14" width="6" height="28" rx="1.5" fill="currentColor"/><path d="M5 33h18M31 28h4M47 28h4" stroke="currentColor" stroke-width="2" opacity=".5"/>'
  },
  {
    slug: "index-read-write", cat: "de", title: "Indexes: read speed vs. write cost",
    summary: "An index turns a scan into a lookup, but every write must update it, and each extra index helps less than the last.",
    factors: ["Read speed", "Write cost", "Storage"], related: ["time-space", "row-column", "normalization"],
    glyph: '<rect x="6" y="8" width="36" height="40" rx="3.5" fill="currentColor" fill-opacity=".12" stroke="currentColor" stroke-width="2.5"/><path d="M13 18h22M13 26h22M13 34h14" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" opacity=".5"/><g fill="currentColor"><rect x="42" y="12" width="10" height="9" rx="2"/><rect x="42" y="25" width="10" height="9" rx="2" opacity=".6"/><rect x="42" y="38" width="10" height="9" rx="2" opacity=".35"/></g>'
  },
  {
    slug: "partitioning", cat: "de", title: "Hash vs. range partitioning",
    summary: "Splitting by key range keeps neighbours together but concentrates bursts. Splitting by hash spreads load but scatters range queries.",
    factors: ["Even load", "Range queries", "Hot spots"], related: ["cap-theorem", "row-column", "file-size"],
    glyph: '<rect x="5" y="8" width="46" height="40" rx="3.5" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M17 8v40M28 8v40M39 8v40" stroke="currentColor" stroke-width="2" opacity=".5"/><g fill="currentColor"><rect x="30" y="14" width="8" height="26" rx="1.5" opacity=".35"/><circle cx="11" cy="18" r="3"/><circle cx="23" cy="34" r="3"/><circle cx="45" cy="22" r="3"/><circle cx="34" cy="42" r="3"/></g>'
  },
  {
    slug: "file-size", cat: "de", title: "File size: many small files vs. few large files",
    summary: "Small files skip precisely but cost a fixed overhead to open each one. Large files read efficiently but force queries to read more than they need.",
    factors: ["Per-file overhead", "Skipping precision", "File size"], related: ["partitioning", "row-column", "batch-size"],
    glyph: '<g fill="currentColor"><rect x="4" y="14" width="7" height="7" rx="1.5"/><rect x="13" y="14" width="7" height="7" rx="1.5"/><rect x="22" y="14" width="7" height="7" rx="1.5"/><rect x="4" y="23" width="7" height="7" rx="1.5"/><rect x="13" y="23" width="7" height="7" rx="1.5"/><rect x="22" y="23" width="7" height="7" rx="1.5"/><rect x="4" y="32" width="7" height="7" rx="1.5"/><rect x="13" y="32" width="7" height="7" rx="1.5"/><rect x="22" y="32" width="7" height="7" rx="1.5"/></g><rect x="35" y="14" width="17" height="25" rx="3" fill="currentColor" fill-opacity=".15" stroke="currentColor" stroke-width="2.5"/><path d="M4 48h48" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity=".4"/>'
  },
  {
    slug: "delivery-guarantees", cat: "de", title: "Delivery guarantees: at most once, at least once, exactly once",
    summary: "When a send can fail halfway, you can accept losses, accept duplicates, or pay extra to avoid both. Each choice moves the problem somewhere else.",
    factors: ["Lost events", "Duplicates", "Cost"], related: ["batch-streaming", "incremental-full", "cap-theorem"],
    glyph: '<rect x="4" y="12" width="40" height="28" rx="4" fill="currentColor" fill-opacity=".12" stroke="currentColor" stroke-width="2.5"/><path d="M5 16 24 30 43 16" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/><circle cx="42" cy="40" r="10" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M37 40l4 4 7-8" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'
  },
  {
    slug: "compression-speed", cat: "de", title: "Compression: ratio vs. CPU speed",
    summary: "Stronger compression means smaller files and less to move, but more CPU. The best codec depends on the link speed and how often data is read.",
    factors: ["Compression ratio", "CPU time", "Bandwidth"], related: ["row-column", "observability-sampling", "time-space"],
    glyph: '<rect x="18" y="14" width="20" height="28" rx="3" fill="currentColor" fill-opacity=".2" stroke="currentColor" stroke-width="2.5"/><g fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 28h9M9 23l5 5-5 5"/><path d="M52 28h-9M47 23l-5 5 5 5"/></g><path d="M23 22h10M23 28h10M23 34h10" stroke="currentColor" stroke-width="2" opacity=".55"/>'
  },
  {
    slug: "watermarks-late-data", cat: "de", title: "Watermarks: latency vs. completeness",
    summary: "A streaming job must decide when a time window is done while late events are still arriving. Close early for speed or wait for completeness.",
    factors: ["Wait time", "Completeness", "Late events"], related: ["batch-streaming", "delivery-guarantees", "incremental-full"],
    glyph: '<path d="M4 44h48" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity=".5"/><g fill="currentColor"><circle cx="9" cy="34" r="3.5"/><circle cx="15" cy="24" r="3.5"/><circle cx="21" cy="36" r="3.5"/><circle cx="27" cy="28" r="3.5"/></g><path d="M34 10v38" stroke="currentColor" stroke-width="2.5" stroke-dasharray="4 3"/><g fill="currentColor" opacity=".35"><circle cx="42" cy="30" r="3.5"/><circle cx="50" cy="20" r="3.5"/></g>'
  },
  {
    slug: "replication-durability", cat: "de", title: "Replication: durability vs. storage cost",
    summary: "Each extra copy makes data loss far less likely and costs a full copy of storage. Where copies live matters as much as how many there are.",
    factors: ["Copies", "Durability", "Storage cost"], related: ["quorum-consistency", "cap-theorem", "partitioning"],
    glyph: '<g fill="currentColor" fill-opacity=".15" stroke="currentColor" stroke-width="2.5"><ellipse cx="28" cy="12" rx="18" ry="5"/><path d="M10 12v10c0 2.8 8 5 18 5s18-2.2 18-5V12" fill="none"/><path d="M10 22v10c0 2.8 8 5 18 5s18-2.2 18-5V22" fill="none"/><path d="M10 32v10c0 2.8 8 5 18 5s18-2.2 18-5V32" fill="none"/></g>'
  },
  {
    slug: "incremental-full", cat: "de", title: "Full refresh vs. incremental loads",
    summary: "Loading only what changed is far cheaper, but it misses deletes and late edits. Drift builds up until a full reload puts it right.",
    factors: ["Cost", "Correctness", "Drift"], related: ["batch-streaming", "watermarks-late-data", "file-size"],
    glyph: '<g fill="currentColor" opacity=".3"><rect x="8" y="8" width="40" height="7" rx="2"/><rect x="8" y="19" width="40" height="7" rx="2"/><rect x="8" y="30" width="40" height="7" rx="2"/><rect x="8" y="41" width="40" height="7" rx="2"/></g><g fill="currentColor"><rect x="8" y="19" width="40" height="7" rx="2"/><rect x="8" y="41" width="40" height="7" rx="2"/></g>'
  },
  {
    slug: "freshness-cost", cat: "de", title: "Freshness vs. cost (refresh interval)",
    summary: "Refreshing twice as often roughly doubles the compute bill and halves the average staleness. The right interval is what the slowest important decision needs.",
    factors: ["Refresh interval", "Compute cost", "Staleness"], related: ["batch-streaming", "cost-of-delay", "time-space"],
    glyph: '<path d="M6 46 20 12V46L34 12V46L48 12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'
  },
  {
    slug: "quality-gates", cat: "de", title: "Data quality gates: blocking vs. letting bad data through",
    summary: "A strict check keeps bad data out and stops the pipeline when it is wrong. A loose one keeps data flowing and lets errors reach the dashboards.",
    factors: ["Strictness", "Bad data caught", "Pipeline availability"], related: ["precision-recall", "schema-write-read", "delivery-guarantees"],
    glyph: '<path d="M28 6 48 14V28C48 40 38 48 28 52 18 48 8 40 8 28V14Z" fill="currentColor" fill-opacity=".15" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="M19 29 26 36 38 22" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>'
  },
  {
    slug: "bias-variance", cat: "ds", title: "Bias vs. variance",
    summary: "A simple model misses the pattern. A flexible one memorises the noise. Error on new data is lowest in between.",
    factors: ["Model complexity", "Generalisation", "Data volume"], related: ["accuracy-interpretability", "robust-estimators", "shrinkage"],
    glyph: '<path d="M6 44C14 40 20 14 28 24S44 8 50 12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><g fill="currentColor"><circle cx="11" cy="40" r="3.2"/><circle cx="22" cy="22" r="3.2"/><circle cx="33" cy="28" r="3.2"/><circle cx="44" cy="12" r="3.2"/></g>'
  },
  {
    slug: "precision-recall", cat: "ds", title: "Precision vs. recall",
    summary: "Flag more and you catch more real cases, but more of your flags are wrong. Where to draw the line depends on which mistake costs more.",
    factors: ["Precision", "Recall", "Cost of errors"], related: ["quality-gates", "proxy-metrics", "significance-power"],
    glyph: '<path d="M3 46C9 46 12 12 19 12S29 46 36 46" fill="currentColor" fill-opacity=".12" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/><path d="M20 46C26 46 29 24 36 24S46 46 53 46" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" opacity=".6"/><path d="M30 6v44" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>'
  },
  {
    slug: "explore-exploit", cat: "ds", title: "Explore vs. exploit",
    summary: "Keep pulling the arm that looks best, or try another that might be better? Exploring costs reward today. Never exploring locks in a guess.",
    factors: ["Exploration", "Short-term reward", "Time left"], related: ["bias-variance", "speed-consensus", "retraining-cadence"],
    glyph: '<path d="M28 50V30M28 30 10 14M28 30 46 14" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" opacity=".55"/><path d="M28 30V10" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><g fill="currentColor"><circle cx="10" cy="14" r="4"/><circle cx="46" cy="14" r="4"/><circle cx="28" cy="8" r="5"/></g>'
  },
  {
    slug: "significance-power", cat: "ds", title: "Significance vs. power (Type I vs. Type II errors)",
    summary: "A test can raise a false alarm or miss a real effect. Making it stricter against one makes the other more likely, unless you collect more data.",
    factors: ["False alarms", "Missed effects", "Sample size"], related: ["precision-recall", "peeking-early-stopping", "robust-estimators"],
    glyph: '<path d="M28 38 20 50h16Z" fill="currentColor"/><path d="M6 36 50 22" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/><circle cx="8" cy="30" r="6" fill="currentColor" fill-opacity=".2" stroke="currentColor" stroke-width="2.5"/><circle cx="48" cy="16" r="6" fill="currentColor"/>'
  },
  {
    slug: "privacy-utility", cat: "ds", title: "Privacy vs. utility (differential privacy)",
    summary: "Adding noise hides any one person but blurs the result. The amount of noise is a dial between privacy and accuracy.",
    factors: ["Privacy", "Accuracy", "Noise"], related: ["exact-approximate", "significance-power", "security-usability"],
    glyph: '<circle cx="28" cy="20" r="9" fill="currentColor"/><path d="M10 50c0-11 8-17 18-17s18 6 18 17Z" fill="currentColor"/><circle cx="28" cy="30" r="25" fill="none" stroke="currentColor" stroke-width="2.5" stroke-dasharray="2 5" stroke-linecap="round" opacity=".6"/>'
  },
  {
    slug: "accuracy-interpretability", cat: "ds", title: "Accuracy vs. interpretability",
    summary: "Flexible models predict better but are harder to explain. How much that matters depends on the stakes of the decision.",
    factors: ["Accuracy", "Explainability", "Stakes"], related: ["bias-variance", "flexibility-simplicity", "jargon-plain-language"],
    glyph: '<rect x="4" y="12" width="24" height="32" rx="3.5" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M10 22h12M10 30h12M10 38h7" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" opacity=".6"/><rect x="32" y="12" width="20" height="32" rx="3.5" fill="currentColor"/>'
  },
  {
    slug: "train-test-split", cat: "ds", title: "Training data vs. test data (the split)",
    summary: "Every row held back for testing is a row the model can't learn from. Too few and the score is noise. Too many and the model being scored is weaker.",
    factors: ["Training data", "Test data", "Score precision"], related: ["bias-variance", "retraining-cadence", "sample-size"],
    glyph: '<rect x="4" y="10" width="34" height="36" rx="3" fill="currentColor" fill-opacity=".18" stroke="currentColor" stroke-width="2.5"/><g fill="currentColor" opacity=".5"><circle cx="13" cy="21" r="2.5"/><circle cx="24" cy="18" r="2.5"/><circle cx="30" cy="30" r="2.5"/><circle cx="16" cy="36" r="2.5"/></g><rect x="42" y="10" width="10" height="36" rx="3" fill="currentColor"/>'
  },
  {
    slug: "proxy-metrics", cat: "ds", title: "Proxy metrics vs. the real goal (Goodhart's law)",
    summary: "We measure what's easy as a stand-in for what we want. Push hard on the stand-in and the two come apart: the number rises while the result stalls or falls.",
    factors: ["The metric", "The real goal", "Pressure"], related: ["precision-recall", "multiple-comparisons", "inside-outside-view"],
    glyph: '<path d="M6 46 50 10" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M6 46C22 30 30 24 36 28S46 40 50 50" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-dasharray="4 4" opacity=".6"/><circle cx="50" cy="10" r="4" fill="currentColor"/>'
  },
  {
    slug: "sample-size", cat: "ds", title: "Sample size: precision vs. cost",
    summary: "Halving the margin of error takes four times the data. Size the sample to the smallest difference that would change your decision.",
    factors: ["Sample size", "Margin of error", "Cost"], related: ["significance-power", "shrinkage", "peeking-early-stopping"],
    glyph: '<g stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M8 12h40M8 8v8M48 8v8" opacity=".35"/><path d="M15 28h26M15 24v8M41 24v8" opacity=".65"/><path d="M22 44h12M22 40v8M34 40v8"/></g><circle cx="28" cy="44" r="3.5" fill="currentColor"/>'
  },
  {
    slug: "multiple-comparisons", cat: "ds", title: "More metrics vs. false discoveries (multiple comparisons)",
    summary: "Test enough metrics and something will look significant by luck. Corrections cut false wins but make real effects harder to find.",
    factors: ["Metrics tested", "False alarms", "Power"], related: ["significance-power", "peeking-early-stopping", "proxy-metrics"],
    glyph: '<g fill="currentColor" opacity=".3"><rect x="6" y="6" width="12" height="12" rx="2"/><rect x="22" y="6" width="12" height="12" rx="2"/><rect x="38" y="6" width="12" height="12" rx="2"/><rect x="6" y="22" width="12" height="12" rx="2"/><rect x="38" y="22" width="12" height="12" rx="2"/><rect x="6" y="38" width="12" height="12" rx="2"/><rect x="22" y="38" width="12" height="12" rx="2"/><rect x="38" y="38" width="12" height="12" rx="2"/></g><rect x="22" y="22" width="12" height="12" rx="2" fill="currentColor"/>'
  },
  {
    slug: "peeking-early-stopping", cat: "ds", title: "Peeking vs. valid results (early stopping in A/B tests)",
    summary: "Checking a test daily and stopping when it looks significant inflates false wins. Sequential designs let you peek safely.",
    factors: ["Looks", "False positives", "Time to decide"], related: ["significance-power", "multiple-comparisons", "explore-exploit"],
    glyph: '<path d="M4 18h48" stroke="currentColor" stroke-width="2.5" stroke-dasharray="4 3" opacity=".6"/><path d="M4 40 12 34 18 38 26 26 32 30 38 14 44 28 52 32" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="38" cy="14" r="4.5" fill="currentColor"/>'
  },
  {
    slug: "shrinkage", cat: "ds", title: "Raw group averages vs. shrinkage (partial pooling)",
    summary: "Small groups give noisy averages. Pulling each toward the overall mean adds a little bias and removes more noise, most of all for the smallest groups.",
    factors: ["Group size", "Noise", "Pull toward the mean"], related: ["bias-variance", "sample-size", "multiple-comparisons"],
    glyph: '<path d="M4 28h48" stroke="currentColor" stroke-width="2" stroke-dasharray="3 3"/><g fill="none" stroke="currentColor" stroke-width="2.5" opacity=".5"><circle cx="10" cy="8" r="3.5"/><circle cx="28" cy="6" r="3.5"/><circle cx="46" cy="10" r="3.5"/><circle cx="14" cy="50" r="3.5"/><circle cx="40" cy="48" r="3.5"/></g><g fill="currentColor"><circle cx="10" cy="20" r="3.5"/><circle cx="28" cy="19" r="3.5"/><circle cx="46" cy="21" r="3.5"/><circle cx="14" cy="38" r="3.5"/><circle cx="40" cy="37" r="3.5"/></g>'
  },
  {
    slug: "retraining-cadence", cat: "ds", title: "Model retraining: staleness vs. cost",
    summary: "Models decay as the world drifts away from their training data. Retraining restores accuracy but costs compute and review each time.",
    factors: ["Retrain interval", "Accuracy decay", "Retraining cost"], related: ["train-test-split", "explore-exploit", "proxy-metrics"],
    glyph: '<path d="M44 20A18 18 0 1 0 46 34" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/><path d="M47 8V22H33" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>'
  },
  {
    slug: "robust-estimators", cat: "ds", title: "Mean vs. median (efficiency vs. robustness)",
    summary: "On clean data the mean is the steadier estimate. A few extreme values drag it, and the median holds still. Trimmed means sit in between.",
    factors: ["Efficiency", "Robustness", "Outlier share"], related: ["bias-variance", "significance-power", "accuracy-interpretability"],
    glyph: '<path d="M4 48H52" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" opacity=".5"/><path d="M6 48C14 48 18 14 26 14S36 48 44 48" fill="currentColor" fill-opacity=".15" stroke="currentColor" stroke-width="3"/><path d="M26 6V48" stroke="currentColor" stroke-width="2" stroke-dasharray="3 3"/><circle cx="50" cy="22" r="4.5" fill="currentColor"/>'
  }
];
