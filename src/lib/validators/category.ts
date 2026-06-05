import { z } from 'zod'

export const categorySchema = z.object({
  name: z
    .string()
    .min(1, 'Name ist erforderlich.')
    .max(100, 'Name darf maximal 100 Zeichen lang sein.'),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Ungültiges Farbformat.'),
  icon: z.string().min(1, 'Icon ist erforderlich.'),
})

export type CategoryInput = z.infer<typeof categorySchema>
