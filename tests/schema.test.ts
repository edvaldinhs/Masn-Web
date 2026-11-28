import { describe, expect, it } from 'vitest';
import { defaultWizardValues, toContributionInput, wizardSchema } from '../src/features/contributions/contributionSchema';

describe('contributionSchema', () => {
  it('valida os dados básicos e converte para PlaceInput', () => {
    const values = defaultWizardValues();
    values.name = 'Centro Cultural';
    values.lat = -5.8;
    values.lng = -35.2;
    expect(wizardSchema.safeParse(values).success).toBe(true);
  });

  it('rejeita nome muito curto', () => {
    const values = defaultWizardValues();
    values.name = 'A';
    const result = wizardSchema.safeParse(values);
    expect(result.success).toBe(false);
  });

  it('gera ContributionInput sem campos vazios', () => {
    const values = defaultWizardValues();
    values.name = 'Centro Cultural';
    const input = toContributionInput(values);
    expect(input.criteria).toHaveLength(10);
    expect(input.contact).toEqual({});
    expect(input.openingHours).toEqual([]);
  });
});
