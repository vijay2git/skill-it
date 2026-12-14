"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export function Chapter07EnterArchive({ registerRef }: { registerRef?: (el: HTMLElement | null) => void }) {
  const sectionRef = useRef<HTMLElement>(null);
  const [repoUrl, setRepoUrl] = useState("");
  const [branch, setBranch] = useState("main");
  const [subdirectory, setSubdirectory] = useState("");
  const [requirements, setRequirements] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    registerRef?.(sectionRef.current);
    return () => registerRef?.(null);
  }, [registerRef]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!repoUrl.trim()) {
      setError("Repository URL is required");
      return;
    }

    const parsed = repoUrl.match(/github\.com\/([^\/]+)\/([^\/]+)/);
    if (!parsed) {
      setError("Please enter a valid GitHub repository URL");
      return;
    }

    setIsSubmitting(true);

    const params = new URLSearchParams({
      url: repoUrl.trim(),
      branch: branch.trim() || "main",
    });
    if (subdirectory.trim()) params.set("subdir", subdirectory.trim());
    if (requirements.trim()) params.set("req", requirements.trim());

    window.location.href = `/analyze?${params.toString()}`;
  };

  return (
    <section
      ref={sectionRef}
      id="enter-archive"
      className="relative min-h-screen flex items-center justify-center overflow-hidden"
      aria-labelledby="enter-heading"
      data-chapter-id="enter-archive"
    >
      <div
        className="absolute inset-0"
        style={{
          background: `
            radial-gradient(ellipse at 50% 50%, rgba(183, 110, 61, 0.06) 0%, transparent 70%),
            #11110F
          `,
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 container-narrow py-24 text-center">
        <p className="technical-label mb-6">
          CHAPTER 07 — ENTER THE ARCHIVE
        </p>

        <h2
          id="enter-heading"
          className="editorial-heading text-4xl sm:text-5xl lg:text-6xl font-light leading-[1.1] mb-8"
        >
          Ready to transform<br />
          <span className="text-copper-gradient">your repository?</span>
        </h2>

        <p className="ui-text text-lg mb-16 max-w-xl mx-auto">
          Enter a GitHub repository URL to begin the analysis. The archive awaits.
        </p>

        <div className="max-w-2xl mx-auto">
          <form onSubmit={handleSubmit} className="space-y-6 text-left">
            <Input
              label="Repository URL"
              placeholder="https://github.com/owner/repository"
              value={repoUrl}
              onChange={(e) => setRepoUrl(e.target.value)}
              error={error}
              helpText="Public GitHub repositories only. Private repos require authentication (coming soon)."
              disabled={isSubmitting}
            />

            <div className="grid md:grid-cols-2 gap-6">
              <Input
                label="Branch"
                placeholder="main"
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                disabled={isSubmitting}
              />
              <Input
                label="Subdirectory (optional)"
                placeholder="packages/core"
                value={subdirectory}
                onChange={(e) => setSubdirectory(e.target.value)}
                helpText="Analyze a specific subdirectory within the repository"
                disabled={isSubmitting}
              />
            </div>

            <div>
              <label htmlFor="requirements" className="label-text">
                Requirements (optional)
              </label>
              <textarea
                id="requirements"
                className="input-field resize-y min-h-[100px] mt-1"
                value={requirements}
                onChange={(e) => setRequirements(e.target.value)}
                placeholder="Specific capabilities you need, integration targets, output format preferences..."
                disabled={isSubmitting}
              />
              <p className="help-text mt-1">
                Describe what you need the skill to do. This guides capability extraction.
              </p>
            </div>

            <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
              {isSubmitting ? "Initializing Analysis..." : "Start Building Skills"}
            </Button>
          </form>

          <div className="mt-10 pt-10 border-t border-stone/20">
            <p className="technical-label mb-4">EXAMPLE REPOSITORIES</p>
            <div className="flex flex-wrap justify-center gap-3">
              {[
                "vercel/next.js",
                "facebook/react",
                "microsoft/vscode",
                "rust-lang/rust",
                "python/cpython",
                "golang/go",
              ].map((repo) => (
                <button
                  key={repo}
                  type="button"
                  className="btn-ghost text-sm px-3 py-1.5"
                  onClick={() => setRepoUrl(`https://github.com/${repo}`)}
                >
                  {repo}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}