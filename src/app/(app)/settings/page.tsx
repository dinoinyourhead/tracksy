import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import SettingsForm from '@/components/settings/settings-form'

export const revalidate = 0 // Disable cache for session syncs

export default async function SettingsPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Einstellungen</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Verwalte deine Kontoeinstellungen und persönlichen Daten.
        </p>
      </div>

      <SettingsForm email={user.email || ''} />
    </div>
  )
}
