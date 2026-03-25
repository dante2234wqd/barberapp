'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase'
import { Shop, Barber, Service } from '@/types/database'
import {
  Scissors, Plus, Copy, Check, Users, Wrench,
  Share2, ChevronRight, X, Clock, DollarSign,
  ToggleLeft, ToggleRight, Link
} from 'lucide-react'

type Tab = 'overview' | 'barbers' | 'services'

interface Props {
  shop: Shop
  barbers: Barber[]
  services: Service[]
}

export default function OwnerDashboard({ shop, barbers: initialBarbers, services: initialServices }: Props) {
  const supabase = createClient()
  const [tab, setTab] = useState<Tab>('overview')
  const [barbers, setBarbers] = useState<Barber[]>(initialBarbers)
  const [services, setServices] = useState<Service[]>(initialServices)
  const [copied, setCopied] = useState(false)

  // Barber state
  const [showBarberModal, setShowBarberModal] = useState(false)
  const [barberName, setBarberName] = useState('')
  const [barberLoading, setBarberLoading] = useState(false)

  // Service state
  const [showServiceModal, setShowServiceModal] = useState(false)
  const [serviceName, setServiceName] = useState('')
  const [serviceDesc, setServiceDesc] = useState('')
  const [serviceDuration, setServiceDuration] = useState('30')
  const [servicePrice, setServicePrice] = useState('')
  const [serviceLoading, setServiceLoading] = useState(false)

  const shopLink = typeof window !== 'undefined' ? `${window.location.origin}/s/${shop.slug}` : `/s/${shop.slug}`

  const copyLink = () => {
    navigator.clipboard.writeText(shopLink)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleAddBarber = async () => {
    if (!barberName) return
    setBarberLoading(true)
    const { data, error } = await supabase
      .from('barbers')
      .insert({ shop_id: shop.id, name: barberName })
      .select()
      .single()
    if (!error && data) {
      setBarbers([...barbers, data])
      setBarberName('')
      setShowBarberModal(false)
    } else {
      alert('Error: ' + error?.message)
    }
    setBarberLoading(false)
  }

  const handleToggleBarber = async (barber: Barber) => {
    const { data } = await supabase
      .from('barbers')
      .update({ is_active: !barber.is_active })
      .eq('id', barber.id)
      .select()
      .single()
    if (data) setBarbers(barbers.map(b => b.id === barber.id ? data : b))
  }

  const handleAddService = async () => {
    if (!serviceName || !servicePrice) return
    setServiceLoading(true)
    const { data, error } = await supabase
      .from('services')
      .insert({
        shop_id: shop.id,
        name: serviceName,
        description: serviceDesc || null,
        duration_minutes: parseInt(serviceDuration),
        price: parseFloat(servicePrice)
      })
      .select()
      .single()
    if (!error && data) {
      setServices([...services, data])
      setServiceName('')
      setServiceDesc('')
      setServiceDuration('30')
      setServicePrice('')
      setShowServiceModal(false)
    } else {
      alert('Error: ' + error?.message)
    }
    setServiceLoading(false)
  }

  const handleToggleService = async (service: Service) => {
    const { data } = await supabase
      .from('services')
      .update({ is_active: !service.is_active })
      .eq('id', service.id)
      .select()
      .single()
    if (data) setServices(services.map(s => s.id === service.id ? data : s))
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a]">

      {/* Header */}
      <div className="border-b border-zinc-800 px-4 md:px-8 py-4">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: shop.primary_color || '#222' }}
            >
              <Scissors className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-white font-bold text-lg">{shop.name}</h1>
              <p className="text-zinc-500 text-xs">Panel del dueño</p>
            </div>
          </div>
          <button
            onClick={copyLink}
            className="flex items-center gap-2 bg-zinc-900 border border-zinc-700 text-zinc-300 px-4 py-2 rounded-xl text-sm hover:bg-zinc-800 transition-colors"
          >
            {copied ? <Check className="w-4 h-4 text-green-400" /> : <Share2 className="w-4 h-4" />}
            {copied ? 'Link copiado' : 'Compartir link'}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-zinc-800 px-4 md:px-8">
        <div className="max-w-4xl mx-auto flex gap-1">
          {([
            { id: 'overview', label: 'Resumen', icon: ChevronRight },
            { id: 'barbers', label: 'Barberos', icon: Users },
            { id: 'services', label: 'Servicios', icon: Wrench },
          ] as { id: Tab; label: string; icon: React.ElementType }[]).map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 px-4 py-3 text-sm border-b-2 transition-colors ${
                tab === t.id
                  ? 'border-white text-white'
                  : 'border-transparent text-zinc-500 hover:text-zinc-300'
              }`}
            >
              <t.icon className="w-4 h-4" />
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 md:px-8 py-6">

        {/* OVERVIEW TAB */}
        {tab === 'overview' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4">
                <p className="text-zinc-500 text-xs mb-1">Barberos activos</p>
                <p className="text-white text-2xl font-bold">{barbers.filter(b => b.is_active).length}</p>
              </div>
              <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4">
                <p className="text-zinc-500 text-xs mb-1">Servicios</p>
                <p className="text-white text-2xl font-bold">{services.filter(s => s.is_active).length}</p>
              </div>
              <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 col-span-2 sm:col-span-1">
                <p className="text-zinc-500 text-xs mb-1">Estado</p>
                <span className="text-green-400 text-sm font-medium">● Activa</span>
              </div>
            </div>

            {/* Link de la barbería */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-3">
                <Link className="w-4 h-4 text-zinc-400" />
                <h3 className="text-white font-medium text-sm">Tu link de barbería</h3>
              </div>
              <p className="text-zinc-500 text-xs mb-3">
                Compartí este link con tus clientes para que puedan sacar turno
              </p>
              <div className="flex items-center gap-2 bg-zinc-800 rounded-xl px-4 py-3">
                <span className="text-zinc-300 text-sm flex-1 truncate">{shopLink}</span>
                <button onClick={copyLink} className="flex-shrink-0">
                  {copied
                    ? <Check className="w-4 h-4 text-green-400" />
                    : <Copy className="w-4 h-4 text-zinc-400 hover:text-white transition-colors" />
                  }
                </button>
              </div>
              <div className="flex gap-2 mt-3">
                <a
                  href={`https://wa.me/?text=Sacá tu turno en ${shop.name}: ${shopLink}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 text-center bg-green-600 hover:bg-green-500 text-white py-2 rounded-xl text-xs font-medium transition-colors"
                >
                  Compartir por WhatsApp
                </a>
                <a
                  href={shopLink}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 text-center bg-zinc-700 hover:bg-zinc-600 text-white py-2 rounded-xl text-xs font-medium transition-colors"
                >
                  Ver página
                </a>
              </div>
            </div>

            {/* Quick actions */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                onClick={() => setTab('barbers')}
                className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 text-left hover:border-zinc-600 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-zinc-800 rounded-lg flex items-center justify-center">
                      <Users className="w-4 h-4 text-zinc-300" />
                    </div>
                    <div>
                      <p className="text-white text-sm font-medium">Gestionar barberos</p>
                      <p className="text-zinc-500 text-xs">{barbers.length} registrados</p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-zinc-600" />
                </div>
              </button>
              <button
                onClick={() => setTab('services')}
                className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 text-left hover:border-zinc-600 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-zinc-800 rounded-lg flex items-center justify-center">
                      <Wrench className="w-4 h-4 text-zinc-300" />
                    </div>
                    <div>
                      <p className="text-white text-sm font-medium">Gestionar servicios</p>
                      <p className="text-zinc-500 text-xs">{services.length} registrados</p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-zinc-600" />
                </div>
              </button>
            </div>
          </div>
        )}

        {/* BARBERS TAB */}
        {tab === 'barbers' && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-white font-semibold">Barberos</h2>
              <button
                onClick={() => setShowBarberModal(true)}
                className="flex items-center gap-2 bg-white text-black px-4 py-2 rounded-xl font-medium text-sm hover:bg-zinc-100 transition-colors"
              >
                <Plus className="w-4 h-4" />
                Agregar
              </button>
            </div>
            <div className="space-y-3">
              {barbers.length === 0 ? (
                <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-10 text-center">
                  <p className="text-zinc-500">No hay barberos registrados</p>
                  <p className="text-zinc-600 text-sm mt-1">Agregá el primero con el botón de arriba</p>
                </div>
              ) : (
                barbers.map(barber => (
                  <div key={barber.id} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-zinc-700 rounded-full flex items-center justify-center">
                        <span className="text-white font-medium text-sm">
                          {barber.name.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <p className="text-white font-medium text-sm">{barber.name}</p>
                        <span className={`text-xs ${barber.is_active ? 'text-green-400' : 'text-zinc-500'}`}>
                          {barber.is_active ? '● Activo' : '● Inactivo'}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => handleToggleBarber(barber)}
                      className="flex items-center gap-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 px-3 py-2 rounded-lg text-xs transition-colors"
                    >
                      {barber.is_active
                        ? <ToggleRight className="w-3.5 h-3.5 text-green-400" />
                        : <ToggleLeft className="w-3.5 h-3.5" />
                      }
                      {barber.is_active ? 'Desactivar' : 'Activar'}
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* SERVICES TAB */}
        {tab === 'services' && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-white font-semibold">Servicios</h2>
              <button
                onClick={() => setShowServiceModal(true)}
                className="flex items-center gap-2 bg-white text-black px-4 py-2 rounded-xl font-medium text-sm hover:bg-zinc-100 transition-colors"
              >
                <Plus className="w-4 h-4" />
                Agregar
              </button>
            </div>
            <div className="space-y-3">
              {services.length === 0 ? (
                <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-10 text-center">
                  <p className="text-zinc-500">No hay servicios registrados</p>
                  <p className="text-zinc-600 text-sm mt-1">Agregá el primero con el botón de arriba</p>
                </div>
              ) : (
                services.map(service => (
                  <div key={service.id} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="text-white font-medium text-sm">{service.name}</p>
                          <span className={`text-xs px-2 py-0.5 rounded-full ${service.is_active ? 'bg-green-500/20 text-green-400' : 'bg-zinc-700 text-zinc-400'}`}>
                            {service.is_active ? 'Activo' : 'Inactivo'}
                          </span>
                        </div>
                        {service.description && (
                          <p className="text-zinc-500 text-xs mt-1">{service.description}</p>
                        )}
                        <div className="flex items-center gap-3 mt-2">
                          <div className="flex items-center gap-1 text-zinc-400 text-xs">
                            <Clock className="w-3 h-3" />
                            {service.duration_minutes} min
                          </div>
                          <div className="flex items-center gap-1 text-zinc-400 text-xs">
                            <DollarSign className="w-3 h-3" />
                            ${service.price.toLocaleString('es-AR')}
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => handleToggleService(service)}
                        className="flex items-center gap-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 px-3 py-2 rounded-lg text-xs transition-colors flex-shrink-0"
                      >
                        {service.is_active
                          ? <ToggleRight className="w-3.5 h-3.5 text-green-400" />
                          : <ToggleLeft className="w-3.5 h-3.5" />
                        }
                        {service.is_active ? 'Desactivar' : 'Activar'}
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* MODAL: Agregar Barbero */}
      {showBarberModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-white font-semibold text-lg">Nuevo Barbero</h2>
              <button onClick={() => setShowBarberModal(false)}>
                <X className="w-5 h-5 text-zinc-500 hover:text-white transition-colors" />
              </button>
            </div>
            <div>
              <label className="text-zinc-400 text-sm mb-2 block">Nombre del barbero</label>
              <input
                type="text"
                value={barberName}
                onChange={e => setBarberName(e.target.value)}
                placeholder="Ej: Lucas"
                className="w-full bg-zinc-800 border border-zinc-700 text-white rounded-xl px-4 py-3 text-sm outline-none focus:border-zinc-500 placeholder:text-zinc-600"
              />
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => { setShowBarberModal(false); setBarberName('') }}
                className="flex-1 border border-zinc-700 text-zinc-400 py-3 rounded-xl text-sm hover:bg-zinc-800 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleAddBarber}
                disabled={barberLoading || !barberName}
                className="flex-1 bg-white text-black py-3 rounded-xl text-sm font-medium hover:bg-zinc-100 transition-colors disabled:opacity-40"
              >
                {barberLoading ? 'Guardando...' : 'Agregar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Agregar Servicio */}
      {showServiceModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-white font-semibold text-lg">Nuevo Servicio</h2>
              <button onClick={() => setShowServiceModal(false)}>
                <X className="w-5 h-5 text-zinc-500 hover:text-white transition-colors" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-zinc-400 text-sm mb-2 block">Nombre del servicio</label>
                <input
                  type="text"
                  value={serviceName}
                  onChange={e => setServiceName(e.target.value)}
                  placeholder="Ej: Corte de pelo"
                  className="w-full bg-zinc-800 border border-zinc-700 text-white rounded-xl px-4 py-3 text-sm outline-none focus:border-zinc-500 placeholder:text-zinc-600"
                />
              </div>
              <div>
                <label className="text-zinc-400 text-sm mb-2 block">Descripción (opcional)</label>
                <input
                  type="text"
                  value={serviceDesc}
                  onChange={e => setServiceDesc(e.target.value)}
                  placeholder="Ej: Corte clásico con tijera"
                  className="w-full bg-zinc-800 border border-zinc-700 text-white rounded-xl px-4 py-3 text-sm outline-none focus:border-zinc-500 placeholder:text-zinc-600"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-zinc-400 text-sm mb-2 block">Duración (min)</label>
                  <select
                    value={serviceDuration}
                    onChange={e => setServiceDuration(e.target.value)}
                    className="w-full bg-zinc-800 border border-zinc-700 text-white rounded-xl px-4 py-3 text-sm outline-none focus:border-zinc-500"
                  >
                    {[15, 20, 30, 45, 60, 90].map(m => (
                      <option key={m} value={m}>{m} min</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-zinc-400 text-sm mb-2 block">Precio ($)</label>
                  <input
                    type="number"
                    value={servicePrice}
                    onChange={e => setServicePrice(e.target.value)}
                    placeholder="0"
                    className="w-full bg-zinc-800 border border-zinc-700 text-white rounded-xl px-4 py-3 text-sm outline-none focus:border-zinc-500 placeholder:text-zinc-600"
                  />
                </div>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => { setShowServiceModal(false); setServiceName(''); setServiceDesc(''); setServicePrice('') }}
                className="flex-1 border border-zinc-700 text-zinc-400 py-3 rounded-xl text-sm hover:bg-zinc-800 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleAddService}
                disabled={serviceLoading || !serviceName || !servicePrice}
                className="flex-1 bg-white text-black py-3 rounded-xl text-sm font-medium hover:bg-zinc-100 transition-colors disabled:opacity-40"
              >
                {serviceLoading ? 'Guardando...' : 'Agregar'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}
