import { clientKey, createThrottle, matchesSecret, readJsonObject, RequestError } from "../../../../lib/request-security";
import { eq } from 'drizzle-orm';
import { getDb } from '../../../../db';
import { mapSettings as mapSettingsTable } from '../../../../db/schema';
import { roadMapSegments, spaces, type Road } from '../../../../lib/game';
import { placedMapLabels } from '../../../../lib/map-display';
import type { MapSettings } from '../../../../lib/map-settings';

export const dynamic = 'force-dynamic';
const roadTypes: Road[] = ['Freeway', 'Highway', 'State road', 'County road'];
const allowedRoads = new Set(roadMapSegments.map(segment => `${segment.a}|${segment.b}`));
const allowAdminAttempt = createThrottle(15, 60_000);
const allowedLabels = new Set(placedMapLabels.map(label => label.id));
const json = (data: unknown, status = 200) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } });

function validSettings(value: unknown): value is MapSettings {
  if (!value || typeof value !== 'object') return false;
  const settings = value as Partial<MapSettings>;
  if (!settings.positions || typeof settings.positions !== 'object' || !settings.roads || typeof settings.roads !== 'object' || (settings.labelPositions !== undefined && (!settings.labelPositions || typeof settings.labelPositions !== 'object'))) return false;
  const positionEntries = Object.entries(settings.positions);
  if (positionEntries.length > Object.keys(spaces).length) return false;
  for (const [id, point] of positionEntries) {
    if (!Object.hasOwn(spaces, id) || !point || !Number.isFinite(point.x) || !Number.isFinite(point.y) || point.x < 0 || point.x > 920 || point.y < 0 || point.y > 1110) return false;
  }
  for (const [key, road] of Object.entries(settings.roads)) if (!allowedRoads.has(key) || !roadTypes.includes(road)) return false;
  for (const [id, point] of Object.entries(settings.labelPositions ?? {})) if (!allowedLabels.has(id) || !point || !Number.isFinite(point.x) || !Number.isFinite(point.y) || point.x < 0 || point.x > 920 || point.y < 0 || point.y > 1110) return false;
  return true;
}

export async function POST(request: Request) {
  const secret = process.env.MAP_ADMIN_PASSWORD;
  if (!secret) return json({ error: 'Map admin is not configured. Add MAP_ADMIN_PASSWORD in Vercel Environment Variables.' }, 503);
  let body: { password?: unknown; action?: unknown; settings?: unknown };
  try { body = await readJsonObject(request, 128 * 1024); } catch (error) { return json({ error: error instanceof RequestError ? error.message : 'Invalid request.' }, error instanceof RequestError ? error.status : 400); }
  if (!allowAdminAttempt(clientKey(request))) return json({ error: 'Too many attempts. Please try again in a minute.' }, 429);
  if (!matchesSecret(body.password, secret)) return json({ error: 'Incorrect admin password.' }, 403);
  if (body.action === 'authenticate') return json({ ok: true });
  if (!validSettings(body.settings)) return json({ error: 'Map changes contain an invalid road or location.' }, 400);
  try {
    const settings = { positions: body.settings.positions, roads: body.settings.roads, labelPositions: body.settings.labelPositions ?? {} };
    const db = getDb();
    const [row] = await db.insert(mapSettingsTable).values({ id: 'global', settings, updated: new Date() })
      .onConflictDoUpdate({ target: mapSettingsTable.id, set: { settings, updated: new Date() } })
      .returning({ updated: mapSettingsTable.updated });
    return json({ ok: true, settings, updated: row.updated });
  } catch (error) {
    console.error('Map save failed', error instanceof Error ? error.name : 'UnknownError');
    return json({ error: 'Unable to save the shared map.' }, 503);
  }
}
