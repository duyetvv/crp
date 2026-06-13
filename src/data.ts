import { StepInfo, SimNode } from './types';

export const STEPS: StepInfo[] = [
  {
    id: 1,
    title: "1. HTML Parsing starts",
    shortDesc: "Browser receives the first bytes and starts tokenizing HTML to build the DOM.",
    detailedExplanation: "The browser's network layer starts receiving HTML characters. The engine immediately parses bytes into tokens, processes them into nodes, and begins building the Document Object Model (DOM) tree. This is an incremental process: the browser doesn't wait for the entire HTML document to download before starting to render elements that are already parsed.",
    statusText: "Parsing HTML document incremental stream...",
    networkStatus: 'idle',
    parserStatus: 'parsing',
    performanceImpact: "HTML payload size directly controls how long tokenizing and initial layout takes. A small, early chunk of HTML allows the browser to show text and structure quickly.",
    bestPractice: "Enable compression (Brotli/GZIP) on your web server and streamline DOM depth to avoid expensive parser overhead.",
    codeSnippet: `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Deep Dive</title>
  <!-- DOM begins here -->
  <link rel="stylesheet" href="style.css">
  <script src="app.js"></script>
</head>
<body>
  <div class="card">
    <h1 class="title">CRP Visualizer</h1>
    <p>Understanding the pipeline...</p>
  </div>
</body>
</html>`,
    highlightLines: [1, 2, 3, 4, 5]
  },
  {
    id: 2,
    title: "2. CSS Link Found",
    shortDesc: "The scanner identifies stylesheets and triggers asynchronous background downloads.",
    detailedExplanation: "The browser identifies the `<link rel=\"stylesheet\">` tag. It pauses building visual representations (but does NOT pause HTML tokenization yet) and issues a network fetch for style.css in the background. CSS is a rendering-blocking resource: the browser will not paint anything onto the screen until the CSS is fully loaded and the CSSOM is constructed, preventing Flash of Unstyled Content (FOUC).",
    statusText: "Spawning background fetch for 'style.css'...",
    networkStatus: 'downloading',
    parserStatus: 'parsing',
    performanceImpact: "Because CSS blocks rendering, slow servers or heavy style files delay initial paint (First Contentful Paint) for users.",
    bestPractice: "Keep critical CSS inline in `<style>` tags for instantaneous initial render, and minify/gzip stylesheets.",
    codeSnippet: `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Deep Dive</title>
  <!-- Stylesheet found! Downloading begins -->
  <link rel="stylesheet" href="style.css">
  <script src="app.js"></script>
</head>
<body>
  <div class="card">
    <h1 class="title">CRP Visualizer</h1>
    <p>Understanding the pipeline...</p>
  </div>
</body>
</html>`,
    highlightLines: [6, 7]
  },
  {
    id: 3,
    title: "3. Script Link Found",
    shortDesc: "Script tag pauses the HTML parser completely while downloading starts.",
    detailedExplanation: "A standard script tag without async/defer attributes is encountered. Since JavaScript can modify both the DOM structure and external styles, the HTML parser is completely PAUSED! The browser spins up a high-priority background network request to download 'app.js'. The parser remains halted, blocking any further DOM node generation.",
    statusText: "[Parser Blocked] Downloading 'app.js'...",
    networkStatus: 'downloading',
    parserStatus: 'paused',
    performanceImpact: "Extremely severe. Inline or external scripts without non-blocking attributes stall HTML parsing, resulting in a blank page or lag in DOM interactive readiness.",
    bestPractice: "Always apply 'defer' (to execute after DOM is fully parsed but before DOMContentLoaded) or 'async' (to run immediately after download) to keep the parser moving.",
    codeSnippet: `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Deep Dive</title>
  <link rel="stylesheet" href="style.css">
  <!-- Script encountered -> Parsing is paused! -->
  <script src="app.js"></script>
</head>
<body>
  <div class="card">
    <h1 class="title">CRP Visualizer</h1>
    <p>Understanding the pipeline...</p>
  </div>
</body>
</html>`,
    highlightLines: [8]
  },
  {
    id: 4,
    title: "4. CSS Finishes Loading",
    shortDesc: "Stylesheet download finishes, and the CSSOM Tree is built.",
    detailedExplanation: "The 'style.css' stylesheet completes downloading. The CSS engine processes all stylesheet selectors (like classes, tag rules) and constructs the CSS Object Model (CSSOM). Crucially, the HTML parser is still paused (waiting for the JS script), and JavaScript execution cannot start yet because scripts must wait for the CSSOM to be fully ready before they run (so they can query style details safely!).",
    statusText: "CSSOM built. Waiting on JS dependencies...",
    networkStatus: 'completed',
    parserStatus: 'paused',
    performanceImpact: "A faster CSS pipeline speeds up this phase. Without CSSOM readiness, even loaded JS cannot execute, elongating the idle time.",
    bestPractice: "Avoid importing files inside CSS using '@import' rule, as it creates deep waterfall chains of network requests.",
    codeSnippet: `/* style.css loaded and parsed into CSSOM */
.card {
  background: #18181b;
  border-radius: 8px;
  padding: 24px;
}
.title {
  color: #10b981;
  font-size: 24px;
}`,
    highlightLines: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
  },
  {
    id: 5,
    title: "5. Script Finishes & Executes",
    shortDesc: "Script finishes downloading and executes because the CSSOM is ready.",
    detailedExplanation: "The 'app.js' script completes its download. Because the CSSOM is already generated and ready, the JavaScript engine can safely execute 'app.js'. The code may dynamically mutate nodes, register handlers, or query styles. It executes synchronously, blocking any layout or browser tasks during its run runtime.",
    statusText: "Executing 'app.js' script body...",
    networkStatus: 'completed',
    parserStatus: 'paused',
    performanceImpact: "Long execution times in scripting block the browser main thread completely, causing freeze states and raising 'Total Blocking Time' (TBT).",
    bestPractice: "Split tasks using requestIdleCallback or micro-tasks, and optimize heavy bundle payloads (code-splitting, Tree shaking).",
    codeSnippet: `// app.js script executing
console.log("Script runs!");
const badge = document.createElement("div");
badge.className = "badge";
badge.innerText = "Interactive Mode";
// Insert to be parsed later
document.body.appendChild(badge);`,
    highlightLines: [1, 2, 3, 4, 5, 6, 7]
  },
  {
    id: 6,
    title: "6. HTML Parsing Resumes",
    shortDesc: "With scripting completed, the browser parser builds the remaining DOM structure.",
    detailedExplanation: "Once the blocking synchronous script finishes execution, the HTML parser finally resumes its work. It tokenizes the remaining HTML markup (including any elements added or modified dynamically via JS) and finishes constructing the final Document Object Model (DOM) Tree structure.",
    statusText: "Resumed parser. Completing DOM construction...",
    networkStatus: 'idle',
    parserStatus: 'parsing',
    performanceImpact: "Minimizing DOM elements downstream ensures rapid conclusion. Heavy markup can cause a noticeable delay in completing the DOM structure.",
    bestPractice: "Maintain a flat DOM hierarchy, avoiding redundant wrapper divs ('divitis') which increase memory overhead and parsing time.",
    codeSnippet: `<!-- Parsing resumed -> Parsing body elements! -->
<body>
  <div class="card">
    <h1 class="title">CRP Visualizer</h1>
    <p>Understanding the pipeline...</p>
  </div>
  <!-- Executed script injected node: -->
  <div class="badge">Interactive Mode</div>
</body>
</html>`,
    highlightLines: [9, 10, 11]
  },
  {
    id: 7,
    title: "7. Render Tree Created",
    shortDesc: "The DOM and CSSOM Trees are combined to form the Render Tree.",
    detailedExplanation: "The browser combines the structural DOM tree with the styling CSSOM. It traverses every visible node from the DOM root and maps matching rules from the CSSOM. Crucially, invisible elements (like '<head>', '<script>', or elements styled with 'display: none') are omitted from the Render Tree because they don't occupy layout space in the final page footprint.",
    statusText: "Matching tree selectors. Render Tree built.",
    networkStatus: 'idle',
    parserStatus: 'completed',
    performanceImpact: "Complex selectors (e.g. '.a > .b .c:nth-child(even)') require more computational traversals to evaluate matches and slow down tree generation.",
    bestPractice: "Use simple, flat CSS class selectors rather than deep, nested CSS rule definitions.",
    codeSnippet: `/* DOM Node matched and styled */
body -> font-family: Inter
.card (Visible Node) -> bg: #18181b, p: 24px
.title (Visible Node) -> color: #10b981
.badge (Visible Node) -> text: Interactive Mode
/* Omitted: <head> and <script> (Not rendering) */`,
    highlightLines: [1, 2, 3, 4, 5, 6]
  },
  {
    id: 8,
    title: "8. Layout & Paint",
    shortDesc: "Exact positions (Layout) are calculated, and elements are painted onto the screen.",
    detailedExplanation: "First, 'Layout' (or Reflow) constructs box geometries, calculating sizes, padding, absolute viewport dimensions, and margins. Once coordinates are mapped, 'Paint' translates layout vectors into active pixels on the screen (rasterizing backgrounds, texts, shadows, and borders into layer textures, which the compositor outputs to your graphics card).",
    statusText: "Reflowing coordinates and rasterizing colors. Painted!",
    networkStatus: 'idle',
    parserStatus: 'completed',
    performanceImpact: "Layout and Paint are extremely CPU/GPU intensive. Animating layout properties (like width, height, top) triggers ongoing reflows, causing lag.",
    bestPractice: "For animations, only use properties that avoid Layout or Paint (specifically 'transform' and 'opacity') to achieve silky smooth 60fps animations.",
    codeSnippet: `/* Layout Engine Output */
viewport: 400px x 600px
.card: x=24px, y=24px, w=352px, h=152px
.title: font=24px, color=emerald-400
/* Rasterization to frame buffer target completed */`,
    highlightLines: [1, 2, 3, 4, 5]
  }
];

// Seed nodes for DOM construction visual simulator
export const DOM_NODES_BY_STEP: Record<number, SimNode[]> = {
  1: [
    {
      id: 'html',
      label: 'html',
      type: 'element',
      status: 'active',
      children: [
        {
          id: 'head',
          label: 'head',
          type: 'element',
          status: 'active',
          children: [
            { id: 'meta', label: 'meta', type: 'element', status: 'active' },
            { id: 'title', label: 'title', type: 'element', status: 'active' }
          ]
        }
      ]
    }
  ],
  2: [
    {
      id: 'html',
      label: 'html',
      type: 'element',
      status: 'active',
      children: [
        {
          id: 'head',
          label: 'head',
          type: 'element',
          status: 'active',
          children: [
            { id: 'meta', label: 'meta', type: 'element', status: 'active' },
            { id: 'title', label: 'title', type: 'element', status: 'active' },
            { id: 'link', label: 'link [style.css]', type: 'element', status: 'pending' }
          ]
        }
      ]
    }
  ],
  3: [
    {
      id: 'html',
      label: 'html',
      type: 'element',
      status: 'active',
      children: [
        {
          id: 'head',
          label: 'head',
          type: 'element',
          status: 'active',
          children: [
            { id: 'meta', label: 'meta', type: 'element', status: 'active' },
            { id: 'title', label: 'title', type: 'element', status: 'active' },
            { id: 'link', label: 'link [style.css]', type: 'element', status: 'pending' },
            { id: 'script', label: 'script [app.js]', type: 'element', status: 'pending' }
          ]
        }
      ]
    }
  ],
  4: [
    {
      id: 'html',
      label: 'html',
      type: 'element',
      status: 'active',
      children: [
        {
          id: 'head',
          label: 'head',
          type: 'element',
          status: 'active',
          children: [
            { id: 'meta', label: 'meta', type: 'element', status: 'active' },
            { id: 'title', label: 'title', type: 'element', status: 'active' },
            { id: 'link', label: 'link [style.css]', type: 'element', status: 'active' },
            { id: 'script', label: 'script [app.js]', type: 'element', status: 'pending' }
          ]
        }
      ]
    }
  ],
  5: [
    {
      id: 'html',
      label: 'html',
      type: 'element',
      status: 'active',
      children: [
        {
          id: 'head',
          label: 'head',
          type: 'element',
          status: 'active',
          children: [
            { id: 'meta', label: 'meta', type: 'element', status: 'active' },
            { id: 'title', label: 'title', type: 'element', status: 'active' },
            { id: 'link', label: 'link [style.css]', type: 'element', status: 'active' },
            { id: 'script', label: 'script [app.js]', type: 'element', status: 'active' }
          ]
        }
      ]
    }
  ],
  6: [
    {
      id: 'html',
      label: 'html',
      type: 'element',
      status: 'active',
      children: [
        {
          id: 'head',
          label: 'head',
          type: 'element',
          status: 'inactive'
        },
        {
          id: 'body',
          label: 'body',
          type: 'element',
          status: 'active',
          children: [
            {
              id: 'card',
              label: 'div.card',
              type: 'element',
              status: 'active',
              children: [
                { id: 'h1', label: 'h1.title', type: 'element', status: 'active' },
                { id: 'p', label: 'p', type: 'element', status: 'active' }
              ]
            },
            {
              id: 'badge',
              label: 'div.badge',
              type: 'element',
              status: 'active'
            }
          ]
        }
      ]
    }
  ],
  7: [
    {
      id: 'html',
      label: 'html',
      type: 'element',
      status: 'active',
      children: [
        {
          id: 'head',
          label: 'head',
          type: 'element',
          status: 'inactive' // head is bypassed in Render Tree!
        },
        {
          id: 'body',
          label: 'body',
          type: 'element',
          status: 'active',
          children: [
            {
              id: 'card',
              label: 'div.card',
              type: 'element',
              status: 'active',
              children: [
                { id: 'h1', label: 'h1.title', type: 'element', status: 'active' },
                { id: 'p', label: 'p', type: 'element', status: 'active' }
              ]
            },
            {
              id: 'badge',
              label: 'div.badge',
              type: 'element',
              status: 'active'
            }
          ]
        }
      ]
    }
  ],
  8: [
    {
      id: 'html',
      label: 'html',
      type: 'element',
      status: 'active',
      children: [
        {
          id: 'body',
          label: 'body',
          type: 'element',
          status: 'active',
          children: [
            {
              id: 'card',
              label: 'div.card',
              type: 'element',
              status: 'active',
              children: [
                { id: 'h1', label: 'h1.title', type: 'element', status: 'active' },
                { id: 'p', label: 'p', type: 'element', status: 'active' }
              ]
            },
            {
              id: 'badge',
              label: 'div.badge',
              type: 'element',
              status: 'active'
            }
          ]
        }
      ]
    }
  ]
};

export const CSSOM_NODES_BY_STEP: Record<number, SimNode[]> = {
  1: [],
  2: [
    { id: 'css-loading', label: 'style.css (Downloading...)', type: 'css-rule', status: 'pending' }
  ],
  3: [
    { id: 'css-loading', label: 'style.css (In transit / Queued)', type: 'css-rule', status: 'pending' }
  ],
  4: [
    {
      id: 'css-root',
      label: 'style.css (Parsed Rules)',
      type: 'css-rule',
      status: 'active',
      children: [
        { id: 'css-card', label: '.card { bg: #181b; border-radius: 8px }', type: 'css-rule', status: 'active' },
        { id: 'css-title', label: '.title { color: #10b981; font-size: 24px }', type: 'css-rule', status: 'active' }
      ]
    }
  ],
  5: [
    {
      id: 'css-root',
      label: 'style.css (Parsed Rules)',
      type: 'css-rule',
      status: 'active',
      children: [
        { id: 'css-card', label: '.card { bg: #181b; border-radius: 8px }', type: 'css-rule', status: 'active' },
        { id: 'css-title', label: '.title { color: #10b981; font-size: 24px }', type: 'css-rule', status: 'active' }
      ]
    }
  ],
  6: [
    {
      id: 'css-root',
      label: 'style.css (Parsed Rules)',
      type: 'css-rule',
      status: 'active',
      children: [
        { id: 'css-card', label: '.card { bg: #181b; border-radius: 8px }', type: 'css-rule', status: 'active' },
        { id: 'css-title', label: '.title { color: #10b981; font-size: 24px }', type: 'css-rule', status: 'active' }
      ]
    }
  ],
  7: [
    {
      id: 'css-root',
      label: 'style.css (Parsed Rules)',
      type: 'css-rule',
      status: 'active',
      children: [
        { id: 'css-card', label: '.card { bg: #181b; border-radius: 8px }', type: 'css-rule', status: 'active' },
        { id: 'css-title', label: '.title { color: #10b981; font-size: 24px }', type: 'css-rule', status: 'active' }
      ]
    }
  ],
  8: [
    {
      id: 'css-root',
      label: 'style.css (Parsed Rules)',
      type: 'css-rule',
      status: 'active',
      children: [
        { id: 'css-card', label: '.card { bg: #181b; border-radius: 8px }', type: 'css-rule', status: 'active' },
        { id: 'css-title', label: '.title { color: #10b981; font-size: 24px }', type: 'css-rule', status: 'active' }
      ]
    }
  ]
};
