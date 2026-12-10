import { getCollection, getEntry } from 'astro:content';

export async function allThinai() {
  return (await getCollection('thinai')).sort((a, b) => a.data.order - b.data.order);
}
export async function thinaiOf(id: string) {
  return (await getEntry('thinai', id))!;
}
export async function questionsByDate() {
  return (await getCollection('questions')).sort((a, b) => +b.data.date - +a.data.date);
}
export async function featuredQuestion() {
  const qs = await questionsByDate();
  return qs.find((q) => q.data.featured) ?? qs[0];
}
export async function poemsFor(questionId: string) {
  return (await getCollection('poems')).filter((p) => p.data.answers.id === questionId);
}
export async function classicsFor(questionId: string) {
  return (await getCollection('classics')).filter((c) => c.data.answers?.id === questionId);
}
export async function answersFor(questionId: string) {
  return (await getCollection('answers')).filter((a) => a.data.question.id === questionId).sort((a, b) => +b.data.date - +a.data.date);
}
