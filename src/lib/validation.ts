import type { DispatchEntry, DispatchFormState } from "@/types/dispatch";

export interface PartyValidationError {
  name?: string;
  billNo?: string;
}

export interface ValidationErrors {
  company?: string;
  partiesGeneral?: string;
  parties: Record<number, PartyValidationError>;
}

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationErrors;
}

export function validateDispatchForm(form: DispatchFormState): ValidationResult {
  const errors: ValidationErrors = {
    parties: {},
  };

  if (!form.company.trim()) {
    errors.company = "Company name is required.";
  }

  if (form.parties.length === 0) {
    errors.partiesGeneral = "At least one party is required.";
  }

  form.parties.forEach((party, index) => {
    const partyErrors: PartyValidationError = {};
    if (!party.name.trim()) {
      partyErrors.name = "Party name is required.";
    }
    if (!party.billNo.trim()) {
      partyErrors.billNo = "Bill number is required.";
    }
    if (partyErrors.name || partyErrors.billNo) {
      errors.parties[index] = partyErrors;
    }
  });

  const isValid =
    !errors.company &&
    !errors.partiesGeneral &&
    Object.keys(errors.parties).length === 0;

  return { isValid, errors };
}

export function sanitizeEntryForSave(
  form: DispatchFormState,
  generateId: () => string
): DispatchEntry {
  return {
    id: form.id ?? generateId(),
    company: form.company.trim(),
    parties: form.parties.map((party) => ({
      name: party.name.trim(),
      billNo: party.billNo.trim(),
      baleCount: party.baleCount.trim(),
      baleNumbers: party.baleNumbers.trim(),
      addOns: party.addOns
        .map((addon) => ({
          id: addon.id,
          kind: addon.kind,
          label: addon.label.trim(),
          value: addon.value.trim(),
        }))
        .filter((addon) => addon.value.length > 0 || addon.label.length > 0),
    })),
    transport: form.transport.trim(),
    lrNo: form.lrNo.trim(),
    date: form.date.trim(),
  };
}
