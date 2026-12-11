import fs from "node:fs";
import path from "node:path";
import puppeteer from "puppeteer-core";
import pptxgen from "pptxgenjs";

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const EDGE_PATH = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const BROWSER_PATH = fs.existsSync(CHROME_PATH) ? CHROME_PATH : EDGE_PATH;

const C = {
  bg: "0B0C0D",
  surface: "131517",
  raised: "24272B",
  text: "F3F2EE",
  muted: "9CA3AF",
  accent: "F05E29",
  amber: "D99621",
  green: "3E8262",
};

const STAGES = [
  {
    num: "01",
    title: "HARDWARE",
    color: "#F05E29",
    pptColor: C.accent,
    items: [
      "ESP32 DevKit V1",
      "NEO-6M GPS",
      "MicroSD Card",
      "Wi-Fi Router",
      "Laptop / PC",
    ],
    // Crisp isometric 3D hardware & tech mark SVG
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="380" height="170" viewBox="0 0 380 170">
      <rect width="380" height="170" fill="#0F1114"/>
      <!-- ESP32 3D Isometric Board -->
      <g transform="translate(22,20)">
        <polygon points="10,48 64,22 98,40 44,66" fill="#1E242D" stroke="#F05E29" stroke-width="2"/>
        <polygon points="10,48 44,66 44,74 10,56" fill="#12161C" stroke="#4B5563"/>
        <polygon points="44,66 98,40 98,48 44,74" fill="#171C24" stroke="#4B5563"/>
        <polygon points="40,34 62,24 80,34 58,44" fill="#A8B0BA" stroke="#F3F2EE" stroke-width="1.2"/>
        <text x="54" y="92" fill="#F3F2EE" font-family="monospace" font-size="10" text-anchor="middle">ESP32</text>
      </g>
      <!-- NEO-6M GPS Patch Module -->
      <g transform="translate(132,20)">
        <rect x="8" y="18" width="46" height="46" rx="3" fill="#1D4ED8" stroke="#93C5FD" stroke-width="1.5"/>
        <rect x="16" y="26" width="30" height="30" rx="2" fill="#E5DFD3" stroke="#1E3A8A"/>
        <circle cx="31" cy="41" r="4" fill="#B47B44"/>
        <text x="31" y="84" fill="#93C5FD" font-family="monospace" font-size="10" text-anchor="middle">NEO-6M</text>
      </g>
      <!-- MicroSD Card -->
      <g transform="translate(206,20)">
        <polygon points="12,18 46,18 46,66 8,66 8,30" fill="#181B20" stroke="#D8AE52" stroke-width="1.5"/>
        <rect x="16" y="54" width="4" height="8" fill="#D8AE52"/>
        <rect x="23" y="54" width="4" height="8" fill="#D8AE52"/>
        <rect x="30" y="54" width="4" height="8" fill="#D8AE52"/>
        <rect x="37" y="54" width="4" height="8" fill="#D8AE52"/>
        <text x="27" y="84" fill="#D8AE52" font-family="monospace" font-size="10" text-anchor="middle">microSD</text>
      </g>
      <!-- Wi-Fi Router + Laptop -->
      <g transform="translate(274,16)">
        <line x1="18" y1="36" x2="14" y2="10" stroke="#F05E29" stroke-width="2.5"/>
        <line x1="48" y1="36" x2="52" y2="10" stroke="#F05E29" stroke-width="2.5"/>
        <rect x="10" y="34" width="46" height="16" rx="2" fill="#252A33" stroke="#9CA3AF" stroke-width="1.5"/>
        <circle cx="20" cy="42" r="2" fill="#3E8262"/>
        <circle cx="28" cy="42" r="2" fill="#F05E29"/>
        <!-- Laptop -->
        <rect x="12" y="68" width="44" height="28" rx="2" fill="#1E293B" stroke="#F3F2EE" stroke-width="1.3"/>
        <polygon points="4,98 64,98 70,106 -2,106" fill="#334155" stroke="#9CA3AF"/>
        <text x="34" y="124" fill="#F3F2EE" font-family="monospace" font-size="10" text-anchor="middle">ROUTER / PC</text>
      </g>
    </svg>`,
  },
  {
    num: "02",
    title: "FIRMWARE",
    color: "#D99621",
    pptColor: C.amber,
    items: ["GhostESP Revival", "ESP-IDF", "FreeRTOS", "C / C++"],
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="380" height="170" viewBox="0 0 380 170">
      <rect width="380" height="170" fill="#0F1114"/>
      <!-- GhostESP Emblem -->
      <g transform="translate(24,26)">
        <rect x="0" y="0" width="84" height="114" rx="4" fill="#181B20" stroke="#D99621" stroke-width="1.8"/>
        <path d="M42 18 C27 18 18 28 18 42 L18 72 L27 65 L35 72 L42 65 L49 72 L57 65 L66 72 L66 42 C66 28 57 18 42 18Z" fill="#0B0C0D" stroke="#F3F2EE" stroke-width="2"/>
        <circle cx="42" cy="40" r="5" fill="#F05E29"/>
        <text x="42" y="96" fill="#D99621" font-family="monospace" font-size="10" font-weight="bold" text-anchor="middle">GhostESP</text>
      </g>
      <!-- ESP-IDF + FreeRTOS + C/C++ Logos -->
      <g transform="translate(126,24)">
        <rect x="0" y="0" width="228" height="32" rx="3" fill="#1D222B" stroke="#E03A34" stroke-width="1.4"/>
        <circle cx="20" cy="16" r="8" fill="#E03A34"/>
        <text x="38" y="21" fill="#F3F2EE" font-family="sans-serif" font-size="13" font-weight="bold">ESP-IDF</text>

        <rect x="0" y="42" width="228" height="32" rx="3" fill="#1D222B" stroke="#3E8262" stroke-width="1.4"/>
        <polygon points="20,49 29,58 20,67 11,58" fill="#3E8262"/>
        <text x="38" y="63" fill="#F3F2EE" font-family="sans-serif" font-size="13" font-weight="bold">FreeRTOS</text>

        <rect x="0" y="84" width="228" height="32" rx="3" fill="#1D222B" stroke="#60A5FA" stroke-width="1.4"/>
        <polygon points="20,89 29,94 29,106 20,111 11,106 11,94" fill="#2563EB"/>
        <text x="20" y="104" fill="#FFF" font-family="monospace" font-size="9" font-weight="bold" text-anchor="middle">C++</text>
        <text x="38" y="105" fill="#F3F2EE" font-family="sans-serif" font-size="13" font-weight="bold">C / C++</text>
      </g>
    </svg>`,
  },
  {
    num: "03",
    title: "FIELD DATA EXPORT",
    color: "#F05E29",
    pptColor: C.accent,
    items: [
      "GhostESP Companion",
      "WiGLE-Compatible CSV",
      "MicroSD / USB Transfer",
    ],
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="380" height="170" viewBox="0 0 380 170">
      <rect width="380" height="170" fill="#0F1114"/>
      <!-- Companion Terminal -->
      <rect x="22" y="24" width="106" height="118" rx="4" fill="#181C22" stroke="#F05E29" stroke-width="1.8"/>
      <rect x="32" y="36" width="86" height="62" fill="#0B0C0D" stroke="#374151"/>
      <line x1="40" y1="50" x2="108" y2="50" stroke="#F05E29" stroke-width="2"/>
      <line x1="40" y1="64" x2="96" y2="64" stroke="#3E8262" stroke-width="2"/>
      <line x1="40" y1="78" x2="102" y2="78" stroke="#8A8D91" stroke-width="2"/>
      <text x="75" y="124" fill="#F3F2EE" font-family="monospace" font-size="10" text-anchor="middle">COMPANION</text>
      <!-- Arrow -->
      <line x1="138" y1="84" x2="168" y2="84" stroke="#F05E29" stroke-width="3"/>
      <polygon points="166,76 180,84 166,92" fill="#F05E29"/>
      <!-- WiGLE CSV 3D Sheet -->
      <g transform="translate(186,22)">
        <polygon points="8,8 84,8 104,28 104,122 8,122" fill="#1A2029" stroke="#D99621" stroke-width="1.8"/>
        <rect x="20" y="38" width="72" height="16" fill="#D99621"/>
        <text x="56" y="50" fill="#0B0C0D" font-family="monospace" font-size="11" font-weight="bold" text-anchor="middle">.CSV</text>
        <line x1="20" y1="70" x2="92" y2="70" stroke="#4B5563" stroke-width="2"/>
        <line x1="20" y1="84" x2="92" y2="84" stroke="#4B5563" stroke-width="2"/>
        <line x1="20" y1="98" x2="76" y2="98" stroke="#4B5563" stroke-width="2"/>
      </g>
      <!-- USB / MicroSD Icon -->
      <g transform="translate(304,34)">
        <rect x="8" y="0" width="44" height="32" fill="#9CA3AF" stroke="#F3F2EE" stroke-width="1.4"/>
        <rect x="16" y="10" width="8" height="8" fill="#111"/>
        <rect x="30" y="10" width="8" height="8" fill="#111"/>
        <rect x="2" y="32" width="56" height="62" rx="3" fill="#24272B" stroke="#F05E29" stroke-width="1.5"/>
        <text x="30" y="68" fill="#F3F2EE" font-family="monospace" font-size="10" text-anchor="middle">USB/SD</text>
      </g>
    </svg>`,
  },
  {
    num: "04",
    title: "DATA ENGINEERING",
    color: "#3E8262",
    pptColor: C.green,
    items: [
      "TypeScript",
      "RFC-4180 CSV Parser",
      "SHA-256 Hashing",
      "Data Validation & Deduplication",
      "Wireless Security Classifier",
      "Geospatial Processing",
    ],
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="380" height="170" viewBox="0 0 380 170">
      <rect width="380" height="170" fill="#0F1114"/>
      <!-- TypeScript Badge -->
      <rect x="22" y="24" width="84" height="84" rx="6" fill="#3178C6"/>
      <text x="64" y="88" fill="#FFFFFF" font-family="sans-serif" font-size="38" font-weight="bold" text-anchor="middle">TS</text>
      <text x="64" y="132" fill="#93C5FD" font-family="monospace" font-size="10" text-anchor="middle">TypeScript</text>
      <!-- 3D Processing Rack & SHA-256 Prism -->
      <g transform="translate(128,22)">
        <rect x="0" y="4" width="228" height="122" rx="4" fill="#14181E" stroke="#3E8262" stroke-width="1.6"/>
        <rect x="14" y="18" width="58" height="40" fill="#1F2937" stroke="#F05E29"/>
        <text x="43" y="42" fill="#F05E29" font-family="monospace" font-size="10" font-weight="bold" text-anchor="middle">RFC-4180</text>
        <rect x="84" y="18" width="58" height="40" fill="#1F2937" stroke="#D99621"/>
        <text x="113" y="42" fill="#D99621" font-family="monospace" font-size="10" font-weight="bold" text-anchor="middle">SHA-256</text>
        <rect x="154" y="18" width="58" height="40" fill="#1F2937" stroke="#3E8262"/>
        <text x="183" y="42" fill="#3E8262" font-family="monospace" font-size="10" font-weight="bold" text-anchor="middle">DEDUP</text>
        <rect x="14" y="70" width="94" height="40" fill="#1F2937" stroke="#3E8262"/>
        <text x="61" y="94" fill="#F3F2EE" font-family="monospace" font-size="10" font-weight="bold" text-anchor="middle">CLASSIFIER</text>
        <rect x="118" y="70" width="94" height="40" fill="#1F2937" stroke="#60A5FA"/>
        <text x="165" y="94" fill="#93C5FD" font-family="monospace" font-size="10" font-weight="bold" text-anchor="middle">GEO-PROJ</text>
      </g>
    </svg>`,
  },
  {
    num: "05",
    title: "BACKEND & CLOUD",
    color: "#3E8262",
    pptColor: C.green,
    items: [
      "Supabase",
      "PostgreSQL",
      "Supabase Authentication",
      "Row Level Security (RLS)",
      "Vercel",
    ],
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="380" height="170" viewBox="0 0 380 170">
      <rect width="380" height="170" fill="#0F1114"/>
      <!-- Supabase Bolt -->
      <g transform="translate(24,26)">
        <rect x="0" y="0" width="98" height="114" rx="4" fill="#14181E" stroke="#3ECF8E" stroke-width="1.6"/>
        <polygon points="52,18 26,64 49,64 46,94 74,48 51,48" fill="#3ECF8E"/>
        <text x="49" y="107" fill="#3ECF8E" font-family="monospace" font-size="10" font-weight="bold" text-anchor="middle">SUPABASE</text>
      </g>
      <!-- PostgreSQL 3D Cylinder -->
      <g transform="translate(140,26)">
        <rect x="0" y="0" width="102" height="114" rx="4" fill="#14181E" stroke="#336791" stroke-width="1.6"/>
        <ellipse cx="51" cy="34" rx="28" ry="10" fill="#336791" stroke="#93C5FD"/>
        <path d="M23 34 L23 76 A28 10 0 0 0 79 76 L79 34" fill="#254E70" stroke="#93C5FD"/>
        <ellipse cx="51" cy="54" rx="28" ry="10" fill="none" stroke="#93C5FD" stroke-opacity="0.5"/>
        <text x="51" y="107" fill="#93C5FD" font-family="monospace" font-size="10" font-weight="bold" text-anchor="middle">POSTGRESQL</text>
      </g>
      <!-- Vercel Triangle -->
      <g transform="translate(260,26)">
        <rect x="0" y="0" width="96" height="114" rx="4" fill="#14181E" stroke="#F3F2EE" stroke-width="1.6"/>
        <polygon points="48,24 80,82 16,82" fill="#F3F2EE"/>
        <text x="48" y="107" fill="#F3F2EE" font-family="monospace" font-size="10" font-weight="bold" text-anchor="middle">VERCEL</text>
      </g>
    </svg>`,
  },
  {
    num: "06",
    title: "INTELLIGENCE WORKSTATION",
    color: "#8A8D91",
    pptColor: C.text,
    items: [
      "Next.js",
      "React",
      "TypeScript",
      "Three.js",
      "React Three Fiber",
      "Leaflet",
      "Recharts",
    ],
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="380" height="170" viewBox="0 0 380 170">
      <rect width="380" height="170" fill="#0F1114"/>
      <!-- Next.js Circle -->
      <g transform="translate(20,24)">
        <circle cx="34" cy="34" r="28" fill="#000" stroke="#F3F2EE" stroke-width="2"/>
        <text x="34" y="42" fill="#F3F2EE" font-family="sans-serif" font-size="22" font-weight="bold" text-anchor="middle">N</text>
        <text x="34" y="78" fill="#F3F2EE" font-family="monospace" font-size="9.5" text-anchor="middle">Next.js</text>
      </g>
      <!-- React Atom -->
      <g transform="translate(98,24)">
        <circle cx="34" cy="34" r="5" fill="#61DAFB"/>
        <ellipse cx="34" cy="34" rx="26" ry="10" fill="none" stroke="#61DAFB" stroke-width="1.8"/>
        <ellipse cx="34" cy="34" rx="26" ry="10" fill="none" stroke="#61DAFB" stroke-width="1.8" transform="rotate(60 34 34)"/>
        <ellipse cx="34" cy="34" rx="26" ry="10" fill="none" stroke="#61DAFB" stroke-width="1.8" transform="rotate(120 34 34)"/>
        <text x="34" y="78" fill="#61DAFB" font-family="monospace" font-size="9.5" text-anchor="middle">React</text>
      </g>
      <!-- Three.js / R3F Pyramid -->
      <g transform="translate(178,24)">
        <polygon points="34,8 62,58 6,58" fill="none" stroke="#F3F2EE" stroke-width="2"/>
        <polygon points="34,24 48,50 20,50" fill="none" stroke="#F05E29" stroke-width="1.8"/>
        <text x="34" y="78" fill="#F05E29" font-family="monospace" font-size="9.5" text-anchor="middle">Three.js</text>
      </g>
      <!-- Leaflet Leaf + Recharts Bars -->
      <g transform="translate(256,24)">
        <path d="M22 56 C10 40 18 16 42 12 C46 34 38 50 22 56Z" fill="#3E8262" stroke="#86EFAC" stroke-width="1.5"/>
        <rect x="54" y="34" width="10" height="24" fill="#F05E29"/>
        <rect x="68" y="20" width="10" height="38" fill="#D99621"/>
        <rect x="82" y="12" width="10" height="46" fill="#3E8262"/>
        <text x="52" y="78" fill="#86EFAC" font-family="monospace" font-size="9.5" text-anchor="middle">Leaflet / Recharts</text>
      </g>
      <!-- Bottom 3D RF Skyline -->
      <line x1="20" y1="124" x2="360" y2="124" stroke="#24272B" stroke-width="1.5"/>
      <text x="190" y="146" fill="#8A8D91" font-family="monospace" font-size="10" text-anchor="middle">NEXT.JS · REACT · TS · THREE.JS · R3F · LEAFLET · RECHARTS</text>
    </svg>`,
  },
];

const OUTPUTS = [
  "2D Geospatial Mapping",
  "3D RF Visualization",
  "Wireless Security Analytics",
  "Data Insights and Reports",
  "CSV / JSON Export",
];

async function main() {
  const root = process.cwd();
  const badgeDir = path.join(root, "assets/tech-badges");
  fs.mkdirSync(badgeDir, { recursive: true });

  console.log("Rendering 6 stage 3D/logo visual headers...");
  const browser = await puppeteer.launch({
    executablePath: BROWSER_PATH,
    headless: "new",
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
    defaultViewport: { width: 380, height: 170, deviceScaleFactor: 2 },
  });
  const page = await browser.newPage();

  for (const st of STAGES) {
    await page.setContent(
      `<!doctype html><html><body style="margin:0;background:#0F1114;">${st.svg}</body></html>`,
      { waitUntil: "load" }
    );
    await page.screenshot({
      path: path.join(badgeDir, `stage-${st.num}.png`),
      type: "png",
    });
  }
  await browser.close();

  console.log("Building exact 1-slide PowerPoint...");
  const pptx = new pptxgen();
  pptx.layout = "LAYOUT_16x9";
  pptx.title = "GHOST INTEL | FROM EDGE CAPTURE TO WIRELESS INTELLIGENCE";
  pptx.author = "404 TEAM NAME NOT FOUND";

  const slide = pptx.addSlide();
  slide.background = { color: C.bg };

  // Header
  slide.addText("GHOST INTEL | FROM EDGE CAPTURE TO WIRELESS INTELLIGENCE", {
    x: 0.38,
    y: 0.22,
    w: 10.6,
    h: 0.42,
    fontFace: "Space Grotesk",
    fontSize: 19,
    color: C.text,
    bold: true,
  });
  slide.addText("6-STAGE TECHNOLOGY PIPELINE", {
    x: 10.7,
    y: 0.25,
    w: 2.25,
    h: 0.34,
    fontFace: "JetBrains Mono",
    fontSize: 9.5,
    color: C.accent,
    bold: true,
    align: "right",
  });
  slide.addShape("rect", {
    x: 0.38,
    y: 0.68,
    w: 12.57,
    h: 0.015,
    fill: { color: C.raised },
  });

  // 6 Horizontal Stages (Left-to-Right) with Connecting Arrows
  const cardW = 1.92;
  const gap = 0.21;
  const startX = 0.38;
  const cardY = 0.85;
  const cardH = 4.95;

  STAGES.forEach((st, idx) => {
    const x = startX + idx * (cardW + gap);

    // Stage Card Container
    slide.addShape("rect", {
      x,
      y: cardY,
      w: cardW,
      h: cardH,
      fill: { color: C.surface },
      line: { color: C.raised, width: 1 },
    });

    // Top Colored Accent Bar
    slide.addShape("rect", {
      x,
      y: cardY,
      w: cardW,
      h: 0.06,
      fill: { color: st.pptColor },
    });

    // Stage Number + Name
    slide.addText(`${st.num}  ${st.title}`, {
      x: x + 0.08,
      y: cardY + 0.12,
      w: cardW - 0.16,
      h: 0.38,
      fontFace: "Space Grotesk",
      fontSize: 10,
      color: st.pptColor,
      bold: true,
      valign: "middle",
    });

    // 3D Hardware / Logo Visual Header
    slide.addImage({
      path: path.join(badgeDir, `stage-${st.num}.png`),
      x: x + 0.08,
      y: cardY + 0.56,
      w: cardW - 0.16,
      h: 0.79,
    });

    // Divider line
    slide.addShape("rect", {
      x: x + 0.08,
      y: cardY + 1.44,
      w: cardW - 0.16,
      h: 0.01,
      fill: { color: C.raised },
    });

    // Exact Listed Technologies (clean readable pills/rows, zero extra descriptions)
    st.items.forEach((item, itemIdx) => {
      const iy = cardY + 1.56 + itemIdx * 0.45;
      slide.addShape("rect", {
        x: x + 0.09,
        y: iy,
        w: cardW - 0.18,
        h: 0.36,
        fill: { color: C.bg },
        line: { color: C.raised, width: 0.75 },
      });
      slide.addText(item, {
        x: x + 0.14,
        y: iy + 0.02,
        w: cardW - 0.28,
        h: 0.32,
        fontFace: "Inter",
        fontSize: 9.2,
        color: C.text,
        valign: "middle",
      });
    });

    // Connecting Arrow to Next Stage
    if (idx < STAGES.length - 1) {
      slide.addShape("rightArrow", {
        x: x + cardW + 0.02,
        y: cardY + 2.32,
        w: gap - 0.04,
        h: 0.24,
        fill: { color: C.accent },
      });
    }
  });

  // Downward Arrow from Stage 6 to Final Output Capabilities
  slide.addShape("downArrow", {
    x: 11.9,
    y: 5.84,
    w: 0.24,
    h: 0.24,
    fill: { color: C.green },
  });

  // Final Output Capabilities Strip
  slide.addShape("rect", {
    x: 0.38,
    y: 6.12,
    w: 12.57,
    h: 1.04,
    fill: { color: C.surface },
    line: { color: C.green, width: 1.2 },
  });
  slide.addText("FINAL OUTPUT CAPABILITIES", {
    x: 0.54,
    y: 6.2,
    w: 4.5,
    h: 0.24,
    fontFace: "JetBrains Mono",
    fontSize: 9.5,
    color: C.green,
    bold: true,
  });

  const outW = 2.34;
  const outGap = 0.14;
  OUTPUTS.forEach((cap, oIdx) => {
    const ox = 0.54 + oIdx * (outW + outGap);
    slide.addShape("rect", {
      x: ox,
      y: 6.5,
      w: outW,
      h: 0.5,
      fill: { color: C.bg },
      line: { color: C.green, width: 0.9 },
    });
    slide.addText(cap, {
      x: ox + 0.08,
      y: 6.52,
      w: outW - 0.16,
      h: 0.46,
      fontFace: "Inter",
      fontSize: 10,
      color: C.text,
      bold: true,
      align: "center",
      valign: "middle",
    });
  });

  const outPath = path.join(root, "GHOST_INTEL_Tech_Pipeline_1Slide.pptx");
  await pptx.writeFile({ fileName: outPath });
  console.log("Generated 1-slide PPTX:", outPath);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
