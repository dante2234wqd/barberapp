'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase'
import { Shop } from '@/types/database'
import { Scissors, Plus, Copy, Check, ToggleLeft, ToggleRight, ExternalLink } from 'lucide-react'

export default function AdminDashboard({ shops }: { shops: Shop[] }) {
  const supabase = createClient()
  const [shopList, setShopList] = useState<Shop[]>(shops)
  const [creating, setCreating] = useState(false)
  const [newName, setNewName] = useState('')
  const [newSlug, setNewSlug] = useState('')
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState<string | null>(null)

  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .trim()
  }

  const handleNameChange = (val: string) => {
    setNewName(val)
    setNewSlug(generateSlug(val))
  }

  const handleCreate = async () => {
    if (!newName || !newSlug) return
    setLoading(true)

    const { data: { user } } = await supabase.auth.getUser()

    const { data, error } = await supabase
      .from('shops')
      .insert({ 
        name: newName, 
        slug: newSlug,
        owner_id: user?.id
      })
      .select()
      .single()

    if (!error && data) {
      setShopList([data, ...shopList])
      setNewName('')
      setNewSlug('')
      setCreating(false)
    } else {
      console.error(error)
      alert('Error: ' + error?.message)
    }
    setLoading(false)
  }

  const handleToggle = async (shop: Shop) => {
    const { data } = await supabase
      .from('shops')
      .update({ is_active: !shop.is_active })
      .eq('id', shop.id)
      .select()
      .single()
    if (data) setShopList(shopList.map(s => s.id === shop.id ? data : s))
  }

  const copyLink = (slug: string) => {
    const url = `${window.location.origin}/s/${slug}`
    navigator.clipboard.writeText(url)
    setCopied(slug)
    setTimeout(() => setCopied(null), 2000)
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] p-4 md:p-8">
      <div className="max-w-4xl mx-auto">

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center">
              <Scissors className="w-5 h-5 text-black" />
            </div>
            <div>
              <h1 className="text-white text-xl font-bold">BarberFlow Admin</h1>
              <p className="text-zinc-500 text-sm">Panel de Super Administrador</p>
            </div>
          </div>
          <button
            onClick={() => setCreating(true)}
            className="flex items-center gap-2 bg-white text-black px-4 py-2 rounded-xl font-medium text-sm hover:bg-zinc-100 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Nueva Barbería
          </button>
        </div>

        {creating && (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 w-full max-w-md">
              <h2 className="text-white font-semibold text-lg mb-6">Nueva Barbería</h2>
              <div className="space-y-4">
                <div>
                  <label className="text-zinc-400 text-sm mb-2 block">Nombre de la barbería</label>
                  <input
                    type="text"
                    value={newName}
                    onChange={e => handleNameChange(e.target.value)}
                    placeholder="Ej: Barbería 1998"
                    className="w-full bg-zinc-800 border border-zinc-700 text-white rounded-xl px-4 py-3 text-sm outline-none focus:border-zinc-500 placeholder:text-zinc-600"
                  />
                </div>
                <div>
                  <label className="text-zinc-400 text-sm mb-2 block">Link único</label>
                  <div className="flex items-center bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3">
                    <span className="text-zinc-500 text-sm">/s/</span>
                    <input
                      type="text"
                      value={newSlug}
                      onChange={e => setNewSlug(e.target.value)}
                      className="flex-1 bg-transparent text-white text-sm outline-none ml-1"
                    />
                  </div>
                  <p className="text-zinc-600 text-xs mt-1">
                    {typeof window !== 'undefined' ? window.location.origin : ''}/s/{newSlug}
                  </p>
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => { setCreating(false); setNewName(''); setNewSlug('') }}
                  className="flex-1 border border-zinc-700 text-zinc-400 py-3 rounded-xl text-sm hover:bg-zinc-800 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleCreate}
                  disabled={loading || !newName || !newSlug}
                  className="flex-1 bg-white text-black py-3 rounded-xl text-sm font-medium hover:bg-zinc-100 transition-colors disabled:opacity-40"
                >
                  {loading ? 'Creando...' : 'Crear Barbería'}
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4">
            <p className="text-zinc-500 text-xs mb-1">Total barberías</p>
            <p className="text-white text-2xl font-bold">{shopList.length}</p>
          </div>
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4">
            <p className="text-zinc-500 text-xs mb-1">Activas</p>
            <p className="text-white text-2xl font-bold">{shopList.filter(s => s.is_active).length}</p>
          </div>
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 col-span-2 sm:col-span-1">
            <p className="text-zinc-500 text-xs mb-1">Inactivas</p>
            <p className="text-white text-2xl font-bold">{shopList.filter(s => !s.is_active).length}</p>
          </div>
        </div>

        <div className="space-y-3">
          {shopList.length === 0 ? (
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-10 text-center">
              <p className="text-zinc-500">No hay barberías creadas todavía</p>
              <p className="text-zinc-600 text-sm mt-1">Creá la primera usando el botón de arriba</p>
            </div>
          ) : (
            shopList.map(shop => (
              <div key={shop.id} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 md:p-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{ backgroundColor: shop.primary_color || '#333' }}
                    >
                      <Scissors className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-white font-medium">{shop.name}</h3>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${shop.is_active ? 'bg-green-500/20 text-green-400' : 'bg-zinc-700 text-zinc-400'}`}>
                          {shop.is_active ? 'Activa' : 'Inactiva'}
                        </span>
                      </div>
                      <p className="text-zinc-500 text-xs mt-0.5">/s/{shop.slug}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      onClick={() => copyLink(shop.slug)}
                      className="flex items-center gap-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 px-3 py-2 rounded-lg text-xs transition-colors"
                    >
                      {copied === shop.slug
                        ? <Check className="w-3.5 h-3.5 text-green-400" />
                        : <Copy className="w-3.5 h-3.5" />
                      }
                      {copied === shop.slug ? 'Copiado' : 'Copiar link'}
                    </button>
                    <a
                      href={`/s/${shop.slug}`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 px-3 py-2 rounded-lg text-xs transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      Ver
                    </a>
                    <button
                      onClick={() => handleToggle(shop)}
                      className="flex items-center gap-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 px-3 py-2 rounded-lg text-xs transition-colors"
                    >
                      {shop.is_active
                        ? <ToggleRight className="w-3.5 h-3.5 text-green-400" />
                        : <ToggleLeft className="w-3.5 h-3.5" />
                      }
                      {shop.is_active ? 'Desactivar' : 'Activar'}
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

      </div>
    </div>
  )
}
