import { eq } from 'drizzle-orm';
import { getDb } from '../../../db';
import { mapSettings as mapSettingsTable } from '../../../db/schema';
import { defaultMapSettings, type MapSettings } from '../../../lib/map-settings';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const [row] = await getDb().select().from(mapSettingsTable).where(eq(mapSettingsTable.id, 'global')).limit(1);
    const stored = row?.settings as MapSettings | undefined;
    const labelPositions = { ...(stored?.labelPositions ?? {}) };
    if (!labelPositions['destination-30-nephi-salina-1'] && labelPositions['destination-30-yuba-i15-exit']) {
      labelPositions['destination-30-nephi-salina-1'] = labelPositions['destination-30-yuba-i15-exit'];
      delete labelPositions['destination-30-yuba-i15-exit'];
    }
    return Response.json({ settings: stored ? { ...defaultMapSettings, ...stored, positions: { ...defaultMapSettings.positions, ...stored.positions }, labelPositions } : defaultMapSettings, updated: row?.updated ?? null }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error('Map read failed', error instanceof Error ? error.name : 'UnknownError');
    return Response.json({ error: 'Unable to read the shared map.' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
  }
}
