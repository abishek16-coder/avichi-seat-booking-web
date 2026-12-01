import { io, type Socket } from 'socket.io-client'
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { getSessionId } from '../lib/session'

type SocketContextValue = {
  socket: Socket | null
  connected: boolean
  subscribe: <T = unknown>(event: string, handler: (payload: T) => void) => () => void
}

const SocketContext = createContext<SocketContextValue>({ socket: null, connected: false, subscribe: () => () => undefined })

export function SocketProvider({ children }: { children: ReactNode }) {
  const sessionId = useMemo(() => getSessionId(), [])
  const [connected, setConnected] = useState(false)

  const socket = useMemo(() => {
    if (!sessionId) return null
    return io({
      path: '/socket.io',
      auth: { sessionId },
      query: { sessionId },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 8,
      timeout: 4000,
    })
  }, [sessionId])

  useEffect(() => {
    if (!socket) return
    const onConnect = () => setConnected(true)
    const onDisconnect = () => setConnected(false)
    const onError = () => setConnected(false)
    socket.on('connect', onConnect)
    socket.on('disconnect', onDisconnect)
    socket.on('connect_error', onError)
    if (socket.connected) setConnected(true)
    return () => {
      socket.off('connect', onConnect)
      socket.off('disconnect', onDisconnect)
      socket.off('connect_error', onError)
      socket.disconnect()
    }
  }, [socket])

  const subscribe = useCallback(
    <T,>(event: string, handler: (payload: T) => void) => {
      if (!socket) return () => undefined
      const listener = (payload: T) => handler(payload)
      socket.on(event, listener)
      return () => socket.off(event, listener)
    },
    [socket],
  )

  const value = useMemo(() => ({ socket, connected, subscribe }), [socket, connected, subscribe])

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>
}

export function useSocket(): SocketContextValue {
  return useContext(SocketContext)
}
