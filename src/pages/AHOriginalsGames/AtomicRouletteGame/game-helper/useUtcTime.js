// hooks/useUtcTime.js
// This hook makes a standard time constant that can be used across the application.
// It updates every second to ensure the time is always accurate.
// import { useState, useEffect } from 'react'

// export const useUtcTime = () => {
//   const [utcDate, setUtcDate] = useState(new Date())

//   useEffect(() => {
//     let timeoutId

//     const tick = () => {
//       const now = new Date()
//       setUtcDate(now)

//       const msUntilNextSecond = 1000 - now.getMilliseconds()
//       timeoutId = setTimeout(tick, msUntilNextSecond)
//     }

//     tick()
//     return () => clearTimeout(timeoutId)
//   }, [])

//   return utcDate
// }

// (Method-2 NTP)
import { useEffect, useRef, useState } from 'react'

export const useUtcTime = () => {
  const [utcDate, setUtcDate] = useState(new Date())

  const baseUtcMsRef = useRef(null) // server UTC timestamp in ms
  const basePerfRef = useRef(null) // performance.now() at sync
  const isSyncedRef = useRef(false)

  const backendURL = process.env.REACT_APP_BACKEND_URL_HTTP

  useEffect(() => {
    let timeoutId = null

    const tick = () => {
      let now

      if (isSyncedRef.current) {
        const elapsed = performance.now() - basePerfRef.current
        now = new Date(baseUtcMsRef.current + elapsed) // always VALID now
      } else {
        now = new Date()
      }

      setUtcDate(now)

      const msToNextSecond = 1000 - now.getMilliseconds()
      timeoutId = setTimeout(tick, msToNextSecond)
    }

    const syncWithServer = async () => {
      try {
        const res = await fetch(`${backendURL}/atomic-roulette/ntp-server-time`)

        const json = await res.json()

        if (!json.data || !json.data.utcTime) {
          throw new Error('API missing utcTime')
        }

        const serverMs = new Date(json.data.utcTime).getTime() // <-- FIXED

        if (!serverMs || isNaN(serverMs)) {
          throw new Error('Invalid server time')
        }

        baseUtcMsRef.current = serverMs
        basePerfRef.current = performance.now()
        isSyncedRef.current = true

        console.log('Synced @', new Date(serverMs).toISOString())
      } catch (err) {
        console.error('sync failed:', err)
        setTimeout(syncWithServer, 5000)
      }
    }

    tick()
    syncWithServer()

    return () => clearTimeout(timeoutId)
  }, [])

  return utcDate
}
