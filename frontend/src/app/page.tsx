
import { Suspense } from "react";
import HomeActions from "@/components/HomeActions";
const API_URL = process.env.NEXT_PUBLIC_API_URL;

interface HealthResponse {
  success: boolean;
  message: string;
  database: string;
  timestamp: string;
}

async function getBackendStatus(): Promise<HealthResponse | null> {
  if (!API_URL) {
    console.error("NEXT_PUBLIC_API_URL is missing");
    return null;
  }

  try {
    const response = await fetch(`${API_URL}/health`, {
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });

    if (!response.ok) {
      console.error("Health check failed:", response.status);
      return null;
    }

    const data: HealthResponse = await response.json();

    console.log("Backend health:", data);

    return data;
  } catch (error) {
    console.error("Backend connection failed:", error);
    return null;
  }
}
// Separate async component for dynamic backend data
async function BackendStatus() {
  const backend = await getBackendStatus();

  return (
    <div className="mt-20 flex flex-wrap items-center justify-center gap-x-7 gap-y-3 border-t border-white/10 pt-6 text-xs text-white/60 lg:justify-start">
      <span className="flex items-center gap-2">
        <span className="h-2 w-2 rounded-full bg-green-400" />
        Frontend Running
      </span>

      <span className="flex items-center gap-2">
        <span
          className={`h-2 w-2 rounded-full ${
            backend?.success ? "bg-green-400" : "bg-red-400"
          }`}
        />
        API {backend?.success ? "Connected" : "Disconnected"}
      </span>

      <span className="flex items-center gap-2">
        <span
          className={`h-2 w-2 rounded-full ${
            backend?.database === "Connected"
              ? "bg-green-400"
              : "bg-red-400"
          }`}
        />
        PostgreSQL {backend?.database || "Unavailable"}
      </span>

      <span className="ml-auto hidden sm:block">
        VIRALLENS · AI DOCUMENT INTELLIGENCE
      </span>
    </div>
  );
}

function BackendStatusFallback() {
  return (
    <div className="mt-20 border-t border-white/10 pt-6 text-center text-xs text-white/50 lg:text-left">
      Checking backend connection...
    </div>
  );
}

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#050414] text-white">
      {/* Background image */}
      <div className="absolute inset-0">
        <img
          src="/hero-bg.webp"
          alt=""
          className="h-full w-full scale-103 object-cover blur-[2px]"
        />

        <div className="absolute inset-0 bg-[#050414]/25" />
      </div>

      {/* Header */}
      <header className="relative z-20 flex items-center justify-between px-7 py-7 sm:px-12 lg:px-16">
        <a href="/" className="text-4xl font-bold tracking-[-2px] sm:text-5xl">
          virallens
        </a>

        <details className="group relative">
          <summary
            aria-label="Open navigation menu"
            className="flex h-12 w-12 cursor-pointer list-none items-center justify-center rounded-full border border-white/30 transition hover:bg-white/10 [&::-webkit-details-marker]:hidden"
          >
            <div className="flex flex-col gap-[5px]">
              <span className="h-[1.5px] w-5 bg-white transition group-open:translate-y-[3px] group-open:rotate-45" />
              <span className="h-[1.5px] w-5 bg-white transition group-open:-translate-y-[3.5px] group-open:-rotate-45" />
            </div>
          </summary>

          <nav className="absolute right-0 top-16 flex w-52 flex-col gap-1 rounded-2xl border border-white/15 bg-[#100b2c]/95 p-3 shadow-2xl backdrop-blur-xl">
            <a
              href="#home"
              className="rounded-lg px-4 py-3 text-sm hover:bg-white/10"
            >
              Home
            </a>

            <a
              href="#explore"
              className="rounded-lg px-4 py-3 text-sm hover:bg-white/10"
            >
              Explore Tech
            </a>

            <a
              href="#about"
              className="rounded-lg px-4 py-3 text-sm hover:bg-white/10"
            >
              About
            </a>

            <a
              href="mailto:hello@virallens.com"
              className="rounded-lg px-4 py-3 text-sm hover:bg-white/10"
            >
              Contact
            </a>
          </nav>
        </details>
      </header>

      {/* Hero section */}
      <section
        id="home"
        className="relative z-10 mx-auto flex min-h-[calc(100vh-110px)] max-w-[1600px] flex-col justify-center px-7 pb-20 pt-16 sm:px-12 lg:px-16"
      >
        <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-12">
          {/* Hero heading */}
          <div className="hero-heading text-center lg:text-right">
            <h1 className="text-[clamp(2.8rem,6.2vw,3.2rem)] font-bold uppercase leading-[0.98] tracking-[-0.045em]">
              Transform
              <br />
              Your Documents
              <br />
              Into Knowledge
              <br />
              With AI-Powered RAG
            </h1>
          </div>

          {/* Hero description */}
          <div id="about" className="flex items-center gap-6 lg:gap-12">
            <div className="hidden h-64 w-[3px] shrink-0 bg-white/80 lg:block" />

            <div>
              <p className="max-w-xl text-center text-lg leading-relaxed text-white/90 sm:text-xl lg:text-left lg:text-[20px] lg:leading-[1.5]">
                Powered by Retrieval-Augmented Generation (RAG), our platform
                transforms your documents into intelligent, searchable
                knowledge. Ask questions in natural language and receive
                context-aware answers backed by relevant document excerpts and
                source citations.
              </p>
            </div>
          </div>
        </div>

        {/* Home actions */}
        <div className="flex justify-center lg:justify-end lg:pr-4">
          <HomeActions />
        </div>

        {/* Backend status - streamed separately */}
        <Suspense fallback={<BackendStatusFallback />}>
          <BackendStatus />
        </Suspense>
      </section>

    
   
    </main>
  );
}
