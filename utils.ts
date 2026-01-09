import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { InventoryOverride, Role } from "./types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const TIMEZONES = [
  "America/Phoenix", // Arizona (Default)
  "America/Los_Angeles",
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "UTC",
  "Europe/London"
];

export const getCurrentDateInTimezone = (timezone?: string) => {
  // Get current date in local timezone (or specified timezone)
  // Use 'en-CA' locale to get YYYY-MM-DD format
  if (timezone) {
    return new Date().toLocaleDateString('en-CA', { timeZone: timezone });
  }
  // If no timezone, use local date
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// Parse a YYYY-MM-DD date string as local time (not UTC)
export const parseLocalDate = (dateStr: string): Date => {
  if (dateStr && dateStr.length === 10 && dateStr.includes('-')) {
    const [y, m, d] = dateStr.split('-').map(Number);
    return new Date(y, m - 1, d);
  }
  return new Date(dateStr);
};

export const formatDate = (dateStr: string) => {
  // Fix timezone offset issue by treating YYYY-MM-DD as local
  const date = parseLocalDate(dateStr);
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric'
  });
};

export const formatTime = (timeStr: string) => {
  // Assuming timeStr is HH:MM or ISO
  if (!timeStr) return '--:--';
  if (timeStr.includes('T')) return new Date(timeStr).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  return timeStr;
};

// Override Precedence: ADMIN > INSPECTOR > CLEANER
export const getEffectiveInventoryValue = (
  overrides: InventoryOverride[],
  itemId: string
): number | null => {
  const itemOverrides = overrides.filter(o => o.itemId === itemId);
  
  if (itemOverrides.length === 0) return null;

  // Sort by precedence then time
  // Higher Role score = higher precedence
  const roleScore = (role: Role) => {
    switch (role) {
      case Role.ADMIN: return 3;
      case Role.INSPECTOR: return 2;
      case Role.CLEANER: return 1;
      default: return 0;
    }
  };

  itemOverrides.sort((a, b) => {
    const scoreA = roleScore(a.role);
    const scoreB = roleScore(b.role);
    if (scoreA !== scoreB) return scoreB - scoreA; // Descending priority
    // If same role, latest wins
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  return itemOverrides[0].value;
};

// Mock Translation Service for dynamic content
export const t_dynamic = (text: string, targetLang: 'en' | 'es'): string => {
  if (targetLang === 'en') return text; // Default assumption input is English-ish
  
  // Mock dictionary
  const dict: Record<string, string> = {
    'Paper Towels': 'Toallas de Papel',
    'Soap': 'Jabón',
    'Firewood': 'Leña',
    'Clean Main Area': 'Limpiar Área Principal',
    'Sanitize Bathroom': 'Desinfectar Baño',
    'Check Damages': 'Verificar Daños',
    'Verify Smoke Detectors': 'Verificar Detectores de Humo',
    'Check HVAC Filters': 'Revisar Filtros HVAC',
    'Inspect Roof for Damage': 'Inspeccionar Techo por Daños',
    'Garage': 'Garaje',
    'Shed': 'Cobertizo',
    'Cabinet': 'Gabinete',
    'General Clean': 'Limpieza General',
    'Broken glass': 'Vidrio roto',
    'Alarm code 1234.': 'Código de alarma 1234.',
    'Buzz #404.': 'Timbre #404.',
    'Key under mat.': 'Llave bajo el tapete.'
  };

  return dict[text] || text;
};

// Mock Translation for Cleaner Notes (Spanish -> English)
export const t_cleaner_note = (text: string): string => {
    // Determine if text is spanish (mock check)
    if (text.includes('limpio') || text.includes('gracias')) {
        return `${text} [Translated: Clean and ready, thanks]`;
    }
    return text;
};