import esmsData from './data/instruments/esms.json';
import gpasData from './data/instruments/gpas.json';
import tccsData from './data/instruments/tccs.json';
import { validateInstrument } from './lib/validation';
import type { Instrument, InstrumentId } from './types/assessment';

export const SCRIPT_URL = import.meta.env.VITE_SCRIPT_URL ?? '';
export const TOKEN = import.meta.env.VITE_SCRIPT_TOKEN ?? '';
export const DRAFT_PREFIX = 'tcit-assessment-draft';
export const SESSION_STORAGE_KEY = 'tcit-assessment-session-id';

export const INSTRUMENTS: Record<InstrumentId, Instrument> = {
  esms: esmsData as Instrument,
  gpas: gpasData as Instrument,
  tccs: tccsData as Instrument,
};

for (const instrument of Object.values(INSTRUMENTS)) {
  const errors = validateInstrument(instrument);
  if (errors.length > 0) {
    throw new Error(`${instrument.id} config invalid: ${errors.join('; ')}`);
  }
}

export function getInstrument(id: string | undefined): Instrument | undefined {
  return id && id in INSTRUMENTS ? INSTRUMENTS[id as InstrumentId] : undefined;
}
