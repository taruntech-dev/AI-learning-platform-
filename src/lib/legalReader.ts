import fs from "fs";
import path from "path";
import { marked } from "marked";

export async function getLegalDocHtml(filename: "privacy.md" | "terms.md" | "cookies.md") {
  const filePath = path.join(process.cwd(), "legal", filename);
  try {
    const rawContent = fs.readFileSync(filePath, "utf-8");
    const htmlContent = marked.parse(rawContent) as string;
    return {
      rawContent,
      htmlContent,
      lastUpdated: "October 3, 2026",
    };
  } catch (error) {
    console.error(`Failed to read legal file: ${filename}`, error);
    return {
      rawContent: "Document temporarily unavailable.",
      htmlContent: "<p>Document temporarily unavailable. Please contact grievance@skillgap.ai</p>",
      lastUpdated: "October 3, 2026",
    };
  }
}
