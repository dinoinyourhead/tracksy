import { z } from 'zod'

export const uuidSchema = z.string().uuid('Ungültige ID.')

export const startTimerSchema = z.object({
  projectId: z.string().uuid('Ungültige Projekt-ID.').nullable(),
  categoryId: z.string().uuid('Ungültige Kategorie-ID.').nullable(),
  note: z.string().max(1000, 'Notiz darf maximal 1000 Zeichen lang sein.').default(''),
})

export const manualEntrySchema = z.object({
  projectId: z.union([z.string().uuid('Ungültige Projekt-ID.'), z.literal('')]).transform(v => v || null),
  categoryId: z.union([z.string().uuid('Ungültige Kategorie-ID.'), z.literal('')]).transform(v => v || null),
  startedAt: z.string().min(1, 'Startzeit ist erforderlich.'),
  endedAt: z.string().min(1, 'Endzeit ist erforderlich.'),
  note: z.string().max(1000, 'Notiz darf maximal 1000 Zeichen lang sein.').default(''),
})

export type StartTimerInput = z.infer<typeof startTimerSchema>
export type ManualEntryInput = z.infer<typeof manualEntrySchema>
