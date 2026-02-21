import { ContactMessage } from '../types'

// In-memory storage for contact messages
export let contactMessages: ContactMessage[] = []

export const addContactMessage = (message: ContactMessage): ContactMessage => {
  contactMessages.push(message)
  return message
}

export const getAllContactMessages = (): ContactMessage[] => {
  return contactMessages
}

export const getContactMessageById = (id: string): ContactMessage | undefined => {
  return contactMessages.find(msg => msg.id === id)
}

export const updateContactMessage = (id: string, updates: Partial<ContactMessage>): ContactMessage | null => {
  const index = contactMessages.findIndex(msg => msg.id === id)
  if (index === -1) return null
  
  contactMessages[index] = { ...contactMessages[index], ...updates }
  return contactMessages[index]
}

export const deleteContactMessage = (id: string): boolean => {
  const index = contactMessages.findIndex(msg => msg.id === id)
  if (index === -1) return false
  
  contactMessages.splice(index, 1)
  return true
}
