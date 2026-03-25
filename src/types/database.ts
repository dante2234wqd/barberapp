export type Role = 'superadmin' | 'owner' | 'barber' | 'client'
export type AppointmentStatus = 'pending' | 'confirmed' | 'done' | 'cancelled'
export type PriorityTier = 'standard' | 'silver' | 'vip'
export type PaymentMethod = 'cash' | 'transfer' | 'card'

export interface Profile {
  id: string
  full_name: string | null
  avatar_url: string | null
  role: Role
  updated_at: string
}

export interface Shop {
  id: string
  owner_id: string
  name: string
  slug: string
  logo_url: string | null
  primary_color: string
  is_active: boolean
  created_at: string
}

export interface Barber {
  id: string
  shop_id: string
  user_id: string | null
  name: string
  avatar_url: string | null
  is_active: boolean
  created_at: string
}

export interface BarberSchedule {
  id: string
  barber_id: string
  day_of_week: number
  start_time: string
  end_time: string
  is_working: boolean
}

export interface Service {
  id: string
  shop_id: string
  name: string
  description: string | null
  duration_minutes: number
  price: number
  is_active: boolean
  created_at: string
}

export interface Client {
  id: string
  user_id: string
  shop_id: string
  visit_count: number
  visit_count_this_month: number
  last_visit_at: string | null
  priority_tier: PriorityTier
  created_at: string
}

export interface Appointment {
  id: string
  shop_id: string
  client_id: string
  barber_id: string
  service_id: string | null
  start_time: string
  end_time: string
  reference_photo_url: string | null
  notes: string | null
  status: AppointmentStatus
  created_at: string
}

export interface Payment {
  id: string
  appointment_id: string
  barber_id: string | null
  shop_id: string
  amount: number
  method: PaymentMethod
  paid_at: string
}

export interface VipBookingWindow {
  id: string
  shop_id: string
  standard_hours_advance: number
  silver_hours_advance: number
  vip_hours_advance: number
  min_visits_silver: number
  min_visits_vip: number
  updated_at: string
}