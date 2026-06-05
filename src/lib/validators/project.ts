import { z } from 'zod'

export const projectSchema = z.object({
  name: z
    .string()
    .min(1, 'Name ist erforderlich.')
    .max(100, 'Name darf maximal 100 Zeichen lang sein.'),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Ungültiges Farbformat.'),
  icon: z.string().min(1, 'Icon ist erforderlich.'),
  is_archived: z.boolean().default(false),
})

export type ProjectInput = z.infer<typeof projectSchema>
