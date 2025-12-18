export const ROLES = ['holder', 'issuer', 'verifier'] as const;
export type Role = (typeof ROLES)[number];

