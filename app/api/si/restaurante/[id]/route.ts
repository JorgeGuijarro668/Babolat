// Lado restaurante. GET → RestaurantInsight con la comunidad actual.
// POST { perfil: TasteProfile } → el mismo cálculo con esa persona sumada (el +1 en vivo del demo).
import { NextResponse } from 'next/server';
import { restaurantInsight } from '@/lib/insights';
import { toCommunity } from '@/lib/perfil';
import { getRestaurante, getRestaurantes, getComunidad } from '@/lib/data';
import type { TasteProfile } from '@/lib/types';

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Ctx) {
  const r = getRestaurante((await params).id);
  if (!r) return NextResponse.json({ error: 'No existe' }, { status: 404 });
  return NextResponse.json({ restaurante: r, insight: restaurantInsight(r, getComunidad(), getRestaurantes()) });
}

export async function POST(req: Request, { params }: Ctx) {
  const r = getRestaurante((await params).id);
  if (!r) return NextResponse.json({ error: 'No existe' }, { status: 404 });
  const { perfil } = (await req.json()) as { perfil: TasteProfile };
  const comunidad = getComunidad();
  return NextResponse.json({
    restaurante: r,
    antes: restaurantInsight(r, comunidad, getRestaurantes()),
    despues: restaurantInsight(r, [...comunidad, toCommunity(perfil)], getRestaurantes(), perfil.archetype),
  });
}
