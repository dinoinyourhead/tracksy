import { createClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

export async function GET() {
  const supabase = await createClient()
  
  // Lightweight count query to active the database.
  // Note: Runs anonymously without cookies, RLS returns 0 rows, which is success.
  const { error } = await supabase
    .from('projects')
    .select('id', { count: 'exact', head: true })

  return Response.json({
    ok: !error,
    timestamp: new Date().toISOString(),
    error: error?.message,
  })
}
