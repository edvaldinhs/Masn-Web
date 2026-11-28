import { z } from 'zod';
import {
  CRITERIA_FALLBACK,
  type Category,
  type Place,
  type PlaceInput,
} from '../../types/api';
import type { OpeningHour, Status } from '../../types/api';

/** `incerto` é calculado no resumo; o contribuidor nunca o informa. */
const statusSchema = z.enum(['possui', 'nao_possui', 'nao_confirmado']);
const categorySchema = z.enum([
  'saude',
  'educacao',
  'transporte',
  'comercio',
  'turismo',
  'servico_publico',
  'outro',
]);

export const wizardSchema = z
  .object({
    /** "existing" atualiza um local já cadastrado; "new" cadastra um novo. */
    mode: z.enum(['existing', 'new']),
    placeId: z.string().optional(),
    lat: z.number().min(-90, 'Latitude inválida.').max(90, 'Latitude inválida.'),
    lng: z.number().min(-180, 'Longitude inválida.').max(180, 'Longitude inválida.'),
    name: z.string().trim().min(2, 'Informe o nome do local (mínimo 2 caracteres).'),
    category: categorySchema,
    description: z.string().optional(),
    street: z.string().optional(),
    number: z.string().optional(),
    complement: z.string().optional(),
    neighborhood: z.string().optional(),
    city: z.string().trim().min(1, 'Informe a cidade.'),
    state: z.string().trim().min(1, 'Informe o estado.'),
    postalCode: z.string().optional(),
    phone: z.string().optional(),
    whatsapp: z.string().optional(),
    sms: z.string().optional(),
    website: z.string().optional(),
    openingHours: z.array(
      z.object({
        day: z.number().int().min(0).max(6),
        open: z.string().optional(),
        close: z.string().optional(),
      }),
    ),
    criteria: z.array(
      z.object({
        key: z.string().min(1),
        status: statusSchema,
        note: z.string().optional(),
        evidenceKey: z.string().optional(),
      }),
    ),
    note: z.string().optional(),
  })
  .superRefine((values, ctx) => {
    if (values.mode === 'existing' && !values.placeId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['placeId'],
        message: 'Selecione um local existente para atualizar.',
      });
    }
  });

export type WizardFormValues = z.infer<typeof wizardSchema>;

function optional(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

export function defaultWizardValues(mode: WizardFormValues['mode'] = 'new'): WizardFormValues {
  return {
    mode,
    placeId: undefined,
    lat: -5.7945,
    lng: -35.211,
    name: '',
    category: 'outro' as Category,
    description: '',
    street: '',
    number: '',
    complement: '',
    neighborhood: '',
    city: 'Natal',
    state: 'RN',
    postalCode: '',
    phone: '',
    whatsapp: '',
    sms: '',
    website: '',
    openingHours: Array.from({ length: 7 }, (_, day) => ({ day, open: '', close: '' })),
    criteria: CRITERIA_FALLBACK.map((criterion) => ({
      key: criterion.key,
      status: 'nao_confirmado' as const,
    })),
    note: '',
  };
}

export interface WizardInit {
  placeId?: string;
  mode?: WizardFormValues['mode'];
}

export function toFormValues(draft: Partial<PlaceInput> | null, init: WizardInit = {}): WizardFormValues {
  const base = defaultWizardValues(init.mode ?? (init.placeId ? 'existing' : 'new'));
  if (!draft) return { ...base, placeId: init.placeId };
  const hours: OpeningHour[] = draft.openingHours?.length
    ? draft.openingHours
    : base.openingHours;
  return {
    ...base,
    placeId: init.placeId,
    lat: draft.location?.lat ?? base.lat,
    lng: draft.location?.lng ?? base.lng,
    name: draft.name ?? base.name,
    category: draft.category ?? base.category,
    description: draft.description ?? '',
    street: draft.address?.street ?? '',
    number: draft.address?.number ?? '',
    complement: draft.address?.complement ?? '',
    neighborhood: draft.address?.neighborhood ?? '',
    city: draft.address?.city ?? base.city,
    state: draft.address?.state ?? base.state,
    postalCode: draft.address?.postalCode ?? '',
    phone: draft.contact?.phone ?? '',
    whatsapp: draft.contact?.whatsapp ?? '',
    sms: draft.contact?.sms ?? '',
    website: draft.contact?.website ?? '',
    openingHours: Array.from({ length: 7 }, (_, day) => {
      const found = hours.find((hour) => hour.day === day);
      return { day, open: found?.open ?? '', close: found?.close ?? '' };
    }),
    criteria: draft.criteria?.length
      ? CRITERIA_FALLBACK.map((catalogItem) => {
          const saved = draft.criteria?.find((item) => item.key === catalogItem.key);
          return {
            key: catalogItem.key,
            status: saved?.status ?? ('nao_confirmado' as const),
            note: saved?.note,
            evidenceKey: saved?.evidenceKey,
          };
        })
      : base.criteria,
  };
}

/** Converte um local já cadastrado em rascunho editável do wizard. */
export function placeToDraft(place: Place): PlaceInput {
  return {
    name: place.name,
    category: place.category,
    description: place.description,
    address: { ...place.address },
    location: {
      lat: place.location.coordinates[1],
      lng: place.location.coordinates[0],
    },
    contact: { ...place.contact },
    openingHours: place.openingHours.map((hour) => ({ ...hour })),
    criteria: place.criteria.map((criterion) => ({
      key: criterion.key,
      status: criterion.status as Status,
    })),
  };
}

/** Converte o formulário exatamente para os formatos do contrato. */
export function toPlaceInput(values: WizardFormValues): PlaceInput {
  return {
    name: values.name.trim(),
    category: values.category,
    description: optional(values.description),
    address: {
      street: optional(values.street),
      number: optional(values.number),
      complement: optional(values.complement),
      neighborhood: optional(values.neighborhood),
      city: values.city.trim(),
      state: values.state.trim(),
      postalCode: optional(values.postalCode),
    },
    location: { lat: Number(values.lat), lng: Number(values.lng) },
    contact: {
      phone: optional(values.phone),
      whatsapp: optional(values.whatsapp),
      sms: optional(values.sms),
      website: optional(values.website),
    },
    openingHours: values.openingHours
      .filter((hour) => hour.open || hour.close)
      .map((hour) => ({ day: hour.day, open: optional(hour.open), close: optional(hour.close) })),
    criteria: values.criteria
      .filter((criterion) => criterion.status)
      .map((criterion) => ({
        key: criterion.key,
        status: criterion.status,
        note: optional(criterion.note),
        evidenceKey: optional(criterion.evidenceKey),
      })),
  };
}

export function toContributionInput(values: WizardFormValues) {
  const place = toPlaceInput(values);
  return {
    criteria: place.criteria,
    note: optional(values.note),
    name: place.name,
    description: place.description,
    contact: place.contact,
    openingHours: place.openingHours,
  };
}
