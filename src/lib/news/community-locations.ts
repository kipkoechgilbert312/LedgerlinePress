/** Location directory rules. Pure: the hierarchy and its constraints are checked before any write. */
export const LOCATION_KINDS = ["country", "region", "district", "city", "ward"] as const;
export type LocationKind = (typeof LOCATION_KINDS)[number];

const ORDER: Record<LocationKind, number> = { country: 0, region: 1, district: 2, city: 3, ward: 4 };

/** A location may only sit directly under a parent one level higher, and a country has no parent. */
export function validParentage(kind: LocationKind, parentKind: LocationKind | null): string | null {
  if (kind === "country") return parentKind === null ? null : "A country cannot sit under another location.";
  if (parentKind === null) return "This location needs a parent.";
  return ORDER[parentKind] === ORDER[kind] - 1 ? null : `A ${kind} must sit under a ${LOCATION_KINDS[ORDER[kind] - 1]}.`;
}

export function validMerge(sourceKind: LocationKind, targetKind: LocationKind, sourceId: string, targetId: string): string | null {
  if (!sourceId || !targetId) return "Choose both locations.";
  if (sourceId === targetId) return "A location cannot be merged into itself.";
  if (sourceKind !== targetKind) return "Only locations of the same kind can be merged.";
  return null;
}

export function slugify(name: string): string {
  return String(name || "").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
}
