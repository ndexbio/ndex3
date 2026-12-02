import React from 'react'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import SettingsPage from './page'

const mockGetCurrentUser = jest.fn()
const mockUpdateCurrentUser = jest.fn()
const mockRefreshUser = jest.fn()
const mockAddToast = jest.fn()
let mockUser: {
  externalId: string
  userName: string
  emailAddress: string
  properties?: Record<string, unknown> | null
} | null

jest.mock('next/navigation', () => ({ useRouter: () => ({ push: jest.fn() }) }))
jest.mock('@/lib/contexts/KeycloakContext', () => ({
  useAuth: () => ({
    isAuthenticated: true,
    token: 'test-token',
    user: mockUser,
    isInitializing: false,
    refreshUser: mockRefreshUser,
    logout: jest.fn(),
  }),
}))
jest.mock('@/lib/contexts/ConfigContext', () => ({
  useConfig: () => ({ ndexBaseUrl: 'https://example.com' }),
}))
jest.mock('@/lib/contexts/ToastContext', () => ({
  useToast: () => ({ addToast: mockAddToast }),
}))
jest.mock('@/lib/api/ndex-client-manager', () => ({
  getNdexClient: () => ({
    user: {
      getCurrentUser: mockGetCurrentUser,
      updateCurrentUser: mockUpdateCurrentUser,
    },
  }),
}))

const usageSwitch = () => screen.getByRole('switch', { name: /monthly usage statistics/i })

beforeEach(() => {
  jest.clearAllMocks()
  mockUser = {
    externalId: 'user-1',
    userName: 'user',
    emailAddress: 'user@example.com',
    properties: { emailUsageStats: false, other: 'keep' },
  }
  mockGetCurrentUser.mockImplementation(async () => mockUser)
  mockUpdateCurrentUser.mockResolvedValue(undefined)
  mockRefreshUser.mockResolvedValue(undefined)
})

it('loads the saved preference and defaults to enabled when absent', () => {
  const { rerender } = render(<SettingsPage />)
  expect(usageSwitch()).not.toBeChecked()
  mockUser = { ...mockUser!, properties: null }
  rerender(<SettingsPage />)
  expect(usageSwitch()).toBeChecked()
})

it('saves the preference without losing profile fields or other properties and loads it again', async () => {
  mockUpdateCurrentUser.mockImplementation(async (updatedUser) => {
    mockUser = updatedUser
  })
  const { unmount } = render(<SettingsPage />)
  fireEvent.click(usageSwitch())
  fireEvent.click(screen.getByRole('button', { name: 'Save Settings' }))

  await waitFor(() => expect(mockUpdateCurrentUser).toHaveBeenCalledWith({
    externalId: 'user-1',
    userName: 'user',
    emailAddress: 'user@example.com',
    properties: { emailUsageStats: true, other: 'keep' },
  }))
  await waitFor(() => expect(mockRefreshUser).toHaveBeenCalled())
  expect(mockAddToast).toHaveBeenCalledWith(expect.objectContaining({ type: 'success' }))

  unmount()
  render(<SettingsPage />)
  expect(usageSwitch()).toBeChecked()
})

it('can turn usage emails off when no preference has been set', async () => {
  mockUser = { ...mockUser!, properties: undefined }
  render(<SettingsPage />)
  expect(usageSwitch()).toBeChecked()
  fireEvent.click(usageSwitch())
  fireEvent.click(screen.getByRole('button', { name: 'Save Settings' }))

  await waitFor(() => expect(mockUpdateCurrentUser).toHaveBeenCalledWith(expect.objectContaining({
    properties: { emailUsageStats: false },
  })))
})

it('keeps unsaved changes and reports an error if saving fails', async () => {
  mockUpdateCurrentUser.mockRejectedValue(new Error('Server unavailable'))
  const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {})
  render(<SettingsPage />)
  fireEvent.click(usageSwitch())
  fireEvent.click(screen.getByRole('button', { name: 'Save Settings' }))

  await waitFor(() => expect(mockAddToast).toHaveBeenCalledWith(expect.objectContaining({
    type: 'error',
    description: 'Server unavailable',
  })))
  expect(usageSwitch()).toBeChecked()
  expect(mockRefreshUser).not.toHaveBeenCalled()
  consoleError.mockRestore()
})

it('preserves notification properties when saving a profile', async () => {
  render(<SettingsPage />)
  fireEvent.click(screen.getByRole('button', { name: /edit profile/i }))
  fireEvent.change(screen.getByLabelText('First Name'), { target: { value: 'New name' } })
  fireEvent.click(screen.getByRole('button', { name: 'Save' }))

  await waitFor(() => expect(mockUpdateCurrentUser).toHaveBeenCalledWith(expect.objectContaining({
    firstName: 'New name',
    properties: { emailUsageStats: false, other: 'keep' },
  })))
})

it('disables profile and settings saves while either user update is pending', async () => {
  const pendingUpdates: Array<() => void> = []
  mockUpdateCurrentUser.mockImplementation(() => new Promise<void>((resolve) => {
    pendingUpdates.push(resolve)
  }))

  render(<SettingsPage />)
  fireEvent.click(usageSwitch())
  fireEvent.click(screen.getByRole('button', { name: 'Save Settings' }))

  await waitFor(() => expect(mockUpdateCurrentUser).toHaveBeenCalledTimes(1))
  expect(screen.getByRole('button', { name: /edit profile/i })).toBeDisabled()
  expect(screen.getByRole('button', { name: 'Saving...' })).toBeDisabled()
  expect(usageSwitch()).toBeDisabled()
  pendingUpdates[0]()

  await waitFor(() => expect(screen.getByRole('button', { name: /edit profile/i })).toBeEnabled())
  fireEvent.click(screen.getByRole('button', { name: /edit profile/i }))
  fireEvent.click(screen.getByRole('button', { name: 'Save' }))

  await waitFor(() => expect(mockUpdateCurrentUser).toHaveBeenCalledTimes(2))
  expect(screen.getByRole('button', { name: 'Saving...' })).toBeDisabled()
  expect(screen.getByRole('button', { name: 'Save Settings', hidden: true })).toBeDisabled()
  expect(screen.getByRole('switch', { name: /monthly usage statistics/i, hidden: true })).toBeDisabled()
  pendingUpdates[1]()

  await waitFor(() => expect(screen.queryByRole('button', { name: 'Saving...' })).not.toBeInTheDocument())
})
