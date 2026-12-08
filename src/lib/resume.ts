// Reads content/resume.yaml (the consulting version), content/resume-mobile.yaml (the mobile version,
// which only overrides a few fields) and content/certs.yaml.
import type { ImageMetadata } from 'astro';
import { z } from 'astro/zod';
import { loadYaml, blank } from './yaml';
import resumeRaw from '../../content/resume.yaml?raw';
import mobileRaw from '../../content/resume-mobile.yaml?raw';
import certsRaw from '../../content/certs.yaml?raw';

const month = blank(z.coerce.string());
// A side project on the PDF: an app folder, optionally with a line of hard numbers ("17 banks, 149 real messages tested").
const project = z
  .union([z.string(), z.object({ app: z.string(), note: blank(z.string()) })])
  .transform((p) => (typeof p === 'string' ? { app: p, note: undefined } : p));

const resumeSchema = z.object({
  headline: z.string(),
  location: z.string(),
  summary: z.string(),
  experience: z.array(
    z.object({
      company: z.string(),
      role: z.string(),
      start: z.coerce.string(),
      end: month,
      place: blank(z.string()),
      points: z.array(z.string()).default([]),
      tools: z.array(z.string()).default([]),
    }),
  ),
  projects: z.array(project).default([]),
  clients: z.array(z.object({ industry: z.string(), region: z.string(), product: z.string() })).default([]),
  skills: z.array(z.object({ group: z.string(), items: z.string() })).default([]),
  education: z.array(z.object({ school: z.string(), degree: z.string(), start: z.coerce.string(), end: month })),
});

const consulting = loadYaml(resumeRaw, resumeSchema, 'content/resume.yaml');
const overrides = loadYaml(
  mobileRaw,
  z.object({
    headline: blank(z.string()),
    summary: blank(z.string()),
    projects: blank(z.array(project)),
    skills: blank(z.array(z.object({ group: z.string(), items: z.string() }))),
  }),
  'content/resume-mobile.yaml',
);
// A field left out of resume-mobile.yaml falls back to resume.yaml.
const mobile = {
  ...consulting,
  ...Object.fromEntries(Object.entries(overrides).filter(([, v]) => v !== undefined)),
} as typeof consulting;

/** Both versions, by the name used in /resume/print/<track> and the PDF file names. */
export const RESUMES = { mobile, consulting };
export type Track = keyof typeof RESUMES;
export const PDFS: Record<Track, string> = { mobile: '/resume.pdf', consulting: '/resume-consulting.pdf' };

/** What the site shows: the mobile version. */
export const RESUME = mobile;

type Img = { default: ImageMetadata };
const certImages = import.meta.glob<Img>('/content/certs/*.{png,jpg,jpeg,webp,svg}', { eager: true });

const certList = loadYaml(
  certsRaw,
  z.object({
    certs: z.array(
      z.object({
        name: z.string(),
        issuer: z.string(),
        date: month,
        image: blank(z.string()),
        colour: z.string().default('#2A2620'),
        url: blank(z.url()),
        show: z.boolean().default(true),
      }),
    ),
  }),
  'content/certs.yaml',
).certs;

export const CERTS = certList
  .filter((c) => c.show)
  .map((c) => {
    // The web editor may store a path ("content/certs/x.png", "/content/certs/x.png"); only the file name matters.
    const file = c.image?.split('/').pop();
    const image = file ? certImages[`/content/certs/${file}`]?.default : undefined;
    if (c.image && !image) throw new Error(`content/certs.yaml: "${c.name}" names image ${c.image}, but content/certs/${c.image} isn't there.`);
    return { ...c, image };
  });
