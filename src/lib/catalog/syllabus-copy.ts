/** Display labels only; never rewrite the stored technical syllabus or session schedule. */
export function syllabusMethodLabel(method: string): string {
  return method === "Role-play dan umpan balik" ? "Simulasi peran dan umpan balik" : method;
}

export function syllabusTopicLabel(topic: string): string {
  return topic.startsWith("Keluaran: ") ? "Hasil kerja: " + topic.slice("Keluaran: ".length) : topic;
}
