export interface Doctor {
  id: number
  name: string
  specialty: string
  dept: string
  rating: number
  reviews: number
  exp: number
  available: string
  badge?: string
  badgeColor?: 'green' | 'blue' | 'amber' | 'red'
  img: string
  bio: string
  education: string[]
}

export interface Service {
  id: number
  name: string
  icon: string
  tag?: string
  desc: string
  treatments: string[]
}

export interface Appointment {
  id: string
  patientName: string
  patientEmail: string
  patientPhone: string
  patientDob?: string
  patientInsurance?: string
  doctorId: number
  doctorName: string
  serviceId: number
  serviceName: string
  date: string
  time: string
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled'
  notes?: string
  createdAt: string
  updatedAt?: string
}

export interface ContactForm {
  name: string
  email: string
  phone: string
  dept: string
  message: string
}

export interface ContactMessage extends ContactForm {
  id: string
  status: 'unread' | 'read' | 'replied'
  createdAt: string
  updatedAt?: string
}

export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}
