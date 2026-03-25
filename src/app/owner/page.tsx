import { createServerSupabaseClient } from '@/lib/supabase-server'
import { redirect } from 'next/navigation'
import OwnerDashboard from './OwnerDashboard'

export default async function OwnerPage() {
  const supabase = await createServerSupabaseClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'owner') redirect('/dashboard')

  const { data: shop } = await supabase
    .from('shops')
    .select('*')
    .eq('owner_id', user.id)
    .single()

  if (!shop) redirect('/dashboard')

  const { data: barbers } = await supabase
    .from('barbers')
    .select('*')
    .eq('shop_id', shop.id)
    .order('created_at', { ascending: true })

  const { data: services } = await supabase
    .from('services')
    .select('*')
    .eq('shop_id', shop.id)
    .order('created_at', { ascending: true })

  return (
    <OwnerDashboard
      shop={shop}
      barbers={barbers || []}
      services={services || []}
    />
  )
}