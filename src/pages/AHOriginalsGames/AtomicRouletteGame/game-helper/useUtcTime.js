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
import { useState, useEffect, useRef } from 'react'

export const useUtcTime = () => {
  const [utcDate, setUtcDate] = useState(new Date())
  const baseUtcMsRef = useRef(null) // server UTC timestamp (in ms)
  const basePerfRef = useRef(null) // client performance.now() at sync
  const isSyncedRef = useRef(false) // switched to atomic?

  const backendURL = process.env.REACT_APP_BACKEND_URL_HTTP

  useEffect(() => {
    let timeoutId

    const tick = () => {
      let now

      if (isSyncedRef.current && baseUtcMsRef.current !== null && basePerfRef.current !== null) {
        const elapsed = performance.now() - basePerfRef.current
        now = new Date(baseUtcMsRef.current + elapsed)
      } else {
        now = new Date()
      }

      setUtcDate(now)

      const msUntilNextSecond = 1000 - now.getMilliseconds()
      timeoutId = setTimeout(tick, msUntilNextSecond)
    }

    const syncWithServer = async () => {
      try {
        const response = await fetch(`${backendURL}/atomic-roulette/ntp-server-time`)
        const { data } = await response.json()

        // Ensure correct data format
        if (!data.timestamp) throw new Error('No timestamp in response')

        baseUtcMsRef.current = data.timestamp
        basePerfRef.current = performance.now()
        isSyncedRef.current = true
        console.log('✌️ ✅ Synced with atomic clock:', new Date(data.timestamp).toISOString())
      } catch (err) {
        console.error('✌️ ❌ Failed to sync with clock server:', err.message)
        // Optional: Retry sync after some time
        setTimeout(syncWithServer, 5000)
      }
    }

    tick() // Start ticking immediately with local time
    syncWithServer() // Begin async sync

    return () => clearTimeout(timeoutId)
  }, [])

  return utcDate
}
