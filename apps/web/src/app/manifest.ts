import type { MetadataRoute } from "next";

/** Web App Manifest for installable mobile PWA support (spec: docs/specs/phase-2.md, PWA-1). */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "SkillForge",
    short_name: "SkillForge",
    description: "Daily practice for the Top 1% software engineering syllabus.",
    start_url: "/",
    display: "standalone",
    background_color: "#f8fafc",
    theme_color: "#1d4ed8",
  };
}
