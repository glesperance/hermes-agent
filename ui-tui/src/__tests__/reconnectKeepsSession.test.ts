import { afterEach, expect, it, vi } from 'vitest'

import { createGatewayEventHandler } from '../app/createGatewayEventHandler.js'
import { patchUiState, resetUiState } from '../app/uiStore.js'

afterEach(() => resetUiState())

const noop = () => undefined

it('gateway.ready reopens the session on screen even when no recovery target was recorded', async () => {
  const newSession = vi.fn()
  const resumeById = vi.fn(async () => undefined)

  const onEvent = createGatewayEventHandler({
    composer: { dequeue: noop, queueEditRef: { current: null }, sendQueued: noop, setInput: noop },
    gateway: { gw: { request: async () => null }, rpc: async () => null },
    session: {
      STARTUP_RESUME_ID: '', colsRef: { current: 80 }, newSession, recoverSidRef: { current: null },
      resetSession: noop, resumeById, setCatalog: noop
    },
    submission: { submitRef: { current: noop } },
    system: { bellOnComplete: false, sys: noop },
    transcript: { appendMessage: noop, panel: noop, setHistoryItems: noop },
    voice: { setProcessing: noop, setRecording: noop, setVoiceEnabled: noop }
  } as any)

  patchUiState({ sid: 'live-1', storedSid: 'stored-1' })
  onEvent({ payload: {}, type: 'gateway.ready' } as any)

  await vi.waitFor(() => expect(resumeById).toHaveBeenCalledWith('stored-1'))
  expect(newSession).not.toHaveBeenCalled()
})
