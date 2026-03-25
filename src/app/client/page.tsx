import { createServerSupabaseClient } from '@/lib/supabase-server'
import { redirect } from 'next/navigation'

export default async function ClientPage() {
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  return (
    <div className="min-h-screen bg-[#0a0a0a] p-4">
      <div className="max-w-2xl mx-auto pt-10">
        <h1 className="text-white text-2xl font-bold">
          Hola, {profile?.full_name?.split(' ')[0]} 👋
        </h1>
        <p className="text-zinc-400 mt-2">Bienvenido a BarberFlow</p>
        <div className="mt-8 bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
          <p className="text-zinc-300">Todavía no estás registrado en ninguna barbería.</p>
          <p className="text-zinc-500 text-sm mt-2">
            Pedile el link a tu barbería para poder sacar turno.
          </p>
        </div>
      </div>
    </div>
  )
}