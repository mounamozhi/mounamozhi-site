// The content model. The QUESTION is the core object: poems, classical verses,
// reader answers and songs all point back to a question.
import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Text in every language the site offers. Only Tamil is required.
// rom = Tamil in Roman letters (the "Aa" toggle).
const text = z.object({
  ta: z.string(),
  hi: z.string().optional(),
  en: z.string().optional(),
  rom: z.string().optional(),
});
const lines = z.object({
  ta: z.array(z.string()),
  hi: z.array(z.string()).optional(),
  en: z.array(z.string()).optional(),
  rom: z.array(z.string()).optional(),
});
// One audio file for one language version. Files are generated or recorded
// ahead of time and only go live once someone has listened (reviewed: true).
const audioTrack = z.object({
  src: z.string(),
  voice: z.enum(['ai', 'human']),
  reader: z.string().optional(), // for human readings
  reviewed: z.boolean().default(false),
  timings: z.array(z.number()).optional(), // start second of each line
});
const audio = z.object({ ta: audioTrack.optional(), hi: audioTrack.optional(), en: audioTrack.optional() }).optional();
const sample = z.boolean().default(false); // true = placeholder, shows a small "sample" tag

const thinai = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/thinai' }),
  schema: z.object({
    order: z.number(),
    name: text,
    feeling: text, // union, waiting...
    scene: text, // the urban landscape
    colour: z.string(), // accent, readable on night background
    ground: z.string(), // deep background tone
    nayika: text.optional(), // the ashta nayika cousin card
  }),
});

const questions = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/questions' }),
  schema: z.object({
    text,
    thinai: reference('thinai'),
    week: z.number().optional(), // set on the question of the week
    date: z.coerce.date(),
    featured: z.boolean().default(false), // the one on the home page
    open: z.boolean().default(true),
    answerCount: z.number().default(0), // updated from the reply inbox
    sample,
  }),
});

const poems = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/poems' }),
  schema: z.object({
    title: text.optional(),
    thinai: reference('thinai'),
    answers: reference('questions'),
    lines,
    readTime: z.string().default('40 sec'),
    audio,
    twin: reference('classics').optional(), // the "someone wrote this before" verse
    song: reference('songs').optional(),
    date: z.coerce.date(),
    series: z.string().optional(), // e.g. "Someone wrote about this before"
    sample,
  }),
});

const classics = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/classics' }),
  schema: z.object({
    work: z.string(), // Kurunthogai
    number: z.string().optional(), // 40
    poet: text,
    language: z.string(), // ta, hi, kn, mr, sa...
    lines: z.array(z.string()), // original script
    rom: z.array(z.string()).optional(),
    meaning: text.partial({ ta: true }), // short meaning in our languages
    context: text.partial({ ta: true }).optional(),
    source: z.string(), // edition or reference
    thinai: reference('thinai'),
    answers: reference('questions').optional(),
    // Classical verses are never read by AI. Human readings only.
    reading: z.object({ src: z.string(), reader: z.string() }).optional(),
    alsoAcrossIndia: z.array(z.object({ label: z.string(), note: z.string().optional() })).default([]),
  }),
});

const songs = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/songs' }),
  schema: z.object({
    title: text,
    thinai: reference('thinai'),
    tempo: z.enum(['slow', 'walk', 'drive']),
    duration: z.string(),
    src: z.string().optional(),
    lyrics: lines,
    timings: z.array(z.number()).optional(),
    credit: z.string(), // honest AI credit, names the tool
    poem: reference('poems').optional(),
    sample,
  }),
});

const books = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/books' }),
  schema: z.object({
    order: z.number(),
    title: text.partial({ ta: true }).extend({ display: z.string() }),
    language: z.enum(['ta', 'hi', 'en']),
    question: text.partial({ ta: true }).optional(), // the question the book asks
    tagline: z.string().optional(),
    freePoems: z.array(reference('poems')).default([]),
    links: z.array(z.object({ shop: z.string(), url: z.string().url() })),
    cover: z.string().optional(),
  }),
});

// Reader answers that the editor PICKED. Raw replies stay in the inbox (server/), never here.
const answers = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/answers' }),
  schema: z.object({
    question: reference('questions'),
    handle: z.string(),
    text: z.string(),
    lang: z.enum(['ta', 'hi', 'en', 'rom']),
    date: z.coerce.date(),
    sample,
  }),
});

const collective = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/collective' }),
  schema: z.object({
    month: z.string(),
    thinai: reference('thinai'),
    lines: z.array(z.string()),
    names: z.array(z.string()),
    others: z.number().default(0),
    sample,
  }),
});

export const collections = { thinai, questions, poems, classics, songs, books, answers, collective };
