/** Ambulance / medical emergency numbers by ISO country code. */
const EMERGENCY_BY_COUNTRY: Record<string, string> = {
  AE: '998',
  SA: '997',
  BH: '999',
  KW: '112',
  QA: '999',
  OM: '9999',
  LB: '140',
  JO: '191',
  EG: '123',
  US: '911',
  GB: '999',
  default: '998',
};

/** Defaults to UAE (fixtures / Emirates ID context) when unknown. */
export function emergencyNumberForCountry(countryCode?: string | null): string {
  const code = (countryCode ?? 'AE').trim().toUpperCase();
  return EMERGENCY_BY_COUNTRY[code] ?? EMERGENCY_BY_COUNTRY.default;
}

export function emergencyTelUrl(number: string): string {
  return `tel:${number.replace(/\s+/g, '')}`;
}
