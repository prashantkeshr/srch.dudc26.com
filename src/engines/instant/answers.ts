export interface InstantAnswer {
  type: 'calculator' | 'conversion' | 'color' | 'timer' | 'definition';
  title: string;
  value: string;
  detail?: string;
}

export function getInstantAnswer(query: string): InstantAnswer | null {
  const q = query.trim().toLowerCase();

  const calc = tryCalculator(q);
  if (calc) return calc;

  const conv = tryConversion(q);
  if (conv) return conv;

  const color = tryColor(query.trim());
  if (color) return color;

  return null;
}

function tryCalculator(q: string): InstantAnswer | null {
  const cleaned = q
    .replace(/what\s+is\s*/i, '')
    .replace(/calculate\s*/i, '')
    .replace(/[×x]/g, '*')
    .replace(/[÷]/g, '/')
    .replace(/\^/g, '**')
    .replace(/,/g, '')
    .trim();

  if (!/^[\d\s+\-*/().%^*]+$/.test(cleaned)) return null;
  if (!/\d/.test(cleaned)) return null;
  if (!/[+\-*/^%]/.test(cleaned)) return null;

  try {
    const fn = new Function(`"use strict"; return (${cleaned});`);
    const result = fn();
    if (typeof result !== 'number' || !isFinite(result)) return null;

    const formatted = Number.isInteger(result) ? result.toLocaleString() : parseFloat(result.toFixed(10)).toLocaleString(undefined, { maximumFractionDigits: 10 });

    return {
      type: 'calculator',
      title: 'Calculator',
      value: formatted,
      detail: `${cleaned} =`,
    };
  } catch {
    return null;
  }
}

const CONVERSION_PATTERNS: Array<{
  regex: RegExp;
  convert: (val: number, from: string, to: string) => { result: number; label: string } | null;
}> = [
  {
    regex: /^([\d,.]+)\s*(km|mi|miles?|kilometers?|metres?|meters?|m|cm|mm|ft|feet|inch|inches|in|yd|yards?)\s+(?:to|in)\s+(km|mi|miles?|kilometers?|metres?|meters?|m|cm|mm|ft|feet|inch|inches|in|yd|yards?)$/,
    convert: (val, from, to) => {
      const toMeters: Record<string, number> = {
        km: 1000, kilometers: 1000, kilometer: 1000,
        mi: 1609.344, miles: 1609.344, mile: 1609.344,
        m: 1, metres: 1, meters: 1, metre: 1, meter: 1,
        cm: 0.01, mm: 0.001,
        ft: 0.3048, feet: 0.3048, foot: 0.3048,
        in: 0.0254, inch: 0.0254, inches: 0.0254,
        yd: 0.9144, yards: 0.9144, yard: 0.9144,
      };
      const fFactor = toMeters[from];
      const tFactor = toMeters[to];
      if (!fFactor || !tFactor) return null;
      const result = (val * fFactor) / tFactor;
      return { result, label: `${val} ${from} = ${parseFloat(result.toFixed(6))} ${to}` };
    },
  },
  {
    regex: /^([\d,.]+)\s*(kg|lb|lbs|pounds?|kilograms?|g|grams?|oz|ounces?)\s+(?:to|in)\s+(kg|lb|lbs|pounds?|kilograms?|g|grams?|oz|ounces?)$/,
    convert: (val, from, to) => {
      const toGrams: Record<string, number> = {
        kg: 1000, kilograms: 1000, kilogram: 1000,
        g: 1, grams: 1, gram: 1,
        lb: 453.592, lbs: 453.592, pounds: 453.592, pound: 453.592,
        oz: 28.3495, ounces: 28.3495, ounce: 28.3495,
      };
      const fFactor = toGrams[from];
      const tFactor = toGrams[to];
      if (!fFactor || !tFactor) return null;
      const result = (val * fFactor) / tFactor;
      return { result, label: `${val} ${from} = ${parseFloat(result.toFixed(6))} ${to}` };
    },
  },
  {
    regex: /^([\d,.]+)\s*°?\s*(c|celsius|f|fahrenheit)\s+(?:to|in)\s+°?\s*(c|celsius|f|fahrenheit)$/,
    convert: (val, from, to) => {
      const isFromC = from === 'c' || from === 'celsius';
      const isToC = to === 'c' || to === 'celsius';
      if (isFromC === isToC) return { result: val, label: `${val}° = ${val}°` };
      const result = isFromC ? (val * 9) / 5 + 32 : ((val - 32) * 5) / 9;
      const fromUnit = isFromC ? '°C' : '°F';
      const toUnit = isToC ? '°C' : '°F';
      return { result, label: `${val}${fromUnit} = ${parseFloat(result.toFixed(2))}${toUnit}` };
    },
  },
];

function tryConversion(q: string): InstantAnswer | null {
  for (const { regex, convert } of CONVERSION_PATTERNS) {
    const match = q.match(regex);
    if (match) {
      const val = parseFloat(match[1].replace(/,/g, ''));
      if (isNaN(val)) continue;
      const result = convert(val, match[2], match[3]);
      if (result) {
        return {
          type: 'conversion',
          title: 'Unit Conversion',
          value: parseFloat(result.result.toFixed(6)).toLocaleString(undefined, { maximumFractionDigits: 6 }),
          detail: result.label,
        };
      }
    }
  }
  return null;
}

function tryColor(q: string): InstantAnswer | null {
  const hexMatch = q.match(/^#([0-9a-f]{3,8})$/i);
  if (hexMatch) {
    let hex = hexMatch[1];
    if (hex.length === 3) hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
    if (hex.length !== 6 && hex.length !== 8) return null;
    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);
    return {
      type: 'color',
      title: 'Color Preview',
      value: `#${hex.toUpperCase()}`,
      detail: `RGB(${r}, ${g}, ${b})`,
    };
  }

  const rgbMatch = q.match(/^rgb\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)$/i);
  if (rgbMatch) {
    const [, r, g, b] = rgbMatch.map(Number);
    const hex = `#${[r, g, b].map((c) => c.toString(16).padStart(2, '0')).join('').toUpperCase()}`;
    return {
      type: 'color',
      title: 'Color Preview',
      value: hex,
      detail: `RGB(${r}, ${g}, ${b})`,
    };
  }

  return null;
}
