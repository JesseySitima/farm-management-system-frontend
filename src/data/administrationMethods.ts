export const administrationMethods = [
  { value: 'Injection', label: 'Injection' },
  { value: 'Drinking Water', label: 'Drinking Water' },
  { value: 'Wing stab', label: 'Through wing' },
  { value: 'Eye Drop', label: 'Eye Drops' },
  { value: 'Other', label: 'Other' },
] as const

export type AdministrationMethod =
  (typeof administrationMethods)[number]['value']