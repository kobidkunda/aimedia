export type ComplianceStatus = 'verified' | 'in-progress' | 'not-held' | 'not-applicable';

export interface ComplianceRecord {
  name: string;
  status: ComplianceStatus;
  /** ISO timestamp when evidence was last checked, or null when unverified. */
  verifiedAt: string | null;
  /** Public evidence page, or null when no publishable evidence exists. */
  evidenceUrl: string | null;
  /** Only true when the certification/claim may be shown as held. */
  displayAllowed: boolean;
}

/**
 * Typed registry prevents generated mockup text from becoming a public claim.
 * No certification is displayed as held until evidence is attached and
 * `displayAllowed` is explicitly set to true.
 */
export const complianceRegistry: ComplianceRecord[] = [
  { name: 'SOC 2 Type II', status: 'not-held', verifiedAt: null, evidenceUrl: null, displayAllowed: false },
  { name: 'ISO 27001', status: 'not-held', verifiedAt: null, evidenceUrl: null, displayAllowed: false },
  { name: 'GDPR certification', status: 'not-held', verifiedAt: null, evidenceUrl: null, displayAllowed: false },
];

export function displayableCompliance(): ComplianceRecord[] {
  return complianceRegistry.filter((record) => record.displayAllowed && record.status === 'verified');
}
