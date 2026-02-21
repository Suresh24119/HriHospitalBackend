import { Appointment } from '../types'

// In-memory storage for appointments
export let appointments: Appointment[] = []

export const addAppointment = (appointment: Appointment): Appointment => {
  appointments.push(appointment)
  return appointment
}

export const getAllAppointments = (): Appointment[] => {
  return appointments
}

export const getAppointmentById = (id: string): Appointment | undefined => {
  return appointments.find(apt => apt.id === id)
}

export const updateAppointment = (id: string, updates: Partial<Appointment>): Appointment | null => {
  const index = appointments.findIndex(apt => apt.id === id)
  if (index === -1) return null
  
  appointments[index] = { ...appointments[index], ...updates }
  return appointments[index]
}

export const deleteAppointment = (id: string): boolean => {
  const index = appointments.findIndex(apt => apt.id === id)
  if (index === -1) return false
  
  appointments.splice(index, 1)
  return true
}
