import { readLocalDb } from "@/lib/local-db";
import { storeConfig, type StoreConfig } from "@/lib/store-config";
import type { DynamicStoreSettings } from "@/types/admin";

function parseWorkingHours(text: string): { day: string; hours: string }[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const idx = line.indexOf(":");
      if (idx === -1) return { day: line, hours: "" };
      return {
        day: line.slice(0, idx).trim(),
        hours: line.slice(idx + 1).trim(),
      };
    });
}

export async function getDynamicStoreSettings(): Promise<DynamicStoreSettings> {
  return readLocalDb().settings;
}

export async function getEffectiveStoreConfig(): Promise<StoreConfig> {
  const s = readLocalDb().settings;
  return {
    ...storeConfig,
    isDemo: s.isDemo,
    name: s.storeName || storeConfig.name,
    tagline: s.tagline || storeConfig.tagline,
    phone: s.phone,
    whatsappNumber: s.whatsappNumber,
    address: s.address,
    mapUrl: s.mapUrl,
    mapEmbedUrl: s.mapEmbedUrl,
    workingHours: parseWorkingHours(s.workingHoursText),
    social: {
      instagram: s.instagramUrl,
      facebook: s.facebookUrl,
    },
  };
}
