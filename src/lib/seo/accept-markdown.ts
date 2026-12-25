/** Benar bila klien meminta text/markdown secara eksplisit dan tidak lebih menyukai HTML. */
export function prefersMarkdown(accept: string | null): boolean {
  if (!accept) return false;
  const quality = (type: string) => {
    for (const entry of accept.split(",")) {
      const [name, ...params] = entry.split(";").map((part) => part.trim().toLowerCase());
      if (name !== type) continue;
      const q = params.find((param) => param.startsWith("q="));
      return q ? Number(q.slice(2)) || 0 : 1;
    }
    return 0;
  };
  const markdown = quality("text/markdown");
  return markdown > 0 && markdown >= quality("text/html");
}
