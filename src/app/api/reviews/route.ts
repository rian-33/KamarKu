import { randomUUID } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getDb } from '@/lib/db';

export const runtime = 'nodejs';

const aspects = ['Keramahan staf', 'Kebersihan', 'Kenyamanan kamar', 'Sarapan', 'Suasana', 'Lokasi'] as const;
const reviewSchema = z.object({
  name: z.string().trim().min(2, 'Nama minimal 2 karakter.').max(60, 'Nama maksimal 60 karakter.'),
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(10, 'Ulasan minimal 10 karakter.').max(800, 'Ulasan maksimal 800 karakter.'),
  aspects: z.array(z.enum(aspects)).max(4).default([]),
});

export function GET() {
  const reviews = getDb()
    .prepare('SELECT id,guest_name AS name,rating,comment,aspects,created_at AS createdAt FROM reviews ORDER BY created_at DESC,id DESC LIMIT 100')
    .all()
    .map((row) => {
      const review = row as { aspects: string; [key: string]: unknown };
      return { ...review, aspects: review.aspects ? review.aspects.split(',') : [] };
    });
  return NextResponse.json({ reviews });
}

export async function POST(request: NextRequest) {
  let input: z.infer<typeof reviewSchema>;
  try {
    input = reviewSchema.parse(await request.json());
  } catch (error) {
    const message = error instanceof z.ZodError ? error.issues[0]?.message : 'Format ulasan tidak valid.';
    return NextResponse.json({ error: message }, { status: 400 });
  }

  const id = randomUUID();
  const db = getDb();
  db.prepare('INSERT INTO reviews (id,guest_name,rating,comment,aspects) VALUES (?,?,?,?,?)')
    .run(id, input.name, input.rating, input.comment, input.aspects.join(','));
  const review = db.prepare('SELECT id,guest_name AS name,rating,comment,aspects,created_at AS createdAt FROM reviews WHERE id=?')
    .get(id) as { id: string; name: string; rating: number; comment: string; aspects: string; createdAt: string };
  return NextResponse.json({ review: { ...review, aspects: review.aspects ? review.aspects.split(',') : [] } }, { status: 201 });
}
