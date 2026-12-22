// Vite/Vitest: `import text from "./file.md?raw"` gives the file's contents as a string.
declare module "*.md?raw" {
  const content: string;
  export default content;
}
