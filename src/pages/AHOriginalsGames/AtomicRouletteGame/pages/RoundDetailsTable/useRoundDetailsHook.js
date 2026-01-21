import { useEffect, useState } from 'react'
import { getRoundDetailsService } from '../../services/atomicRouletteGame.service'

const useRoundDetailsHook = (liveStreamId) => {
  const [roundDetails, setRoundDetails] = useState({
    count: 0,
    rows: []
  })
  const [isRoundDetailsLoading, setIsRoundDetailsLoading] = useState(false)

  const getRoundDetails = async () => {
    try {
      setIsRoundDetailsLoading(true)
      const res = await getRoundDetailsService({ liveStreamId })
      setRoundDetails(res)
    } catch (error) {
      console.error('Error fetching round details:', error)
    } finally {
      setIsRoundDetailsLoading(false)
    }
  }

  useEffect(() => {
    if (liveStreamId) {
      getRoundDetails()
    }
  }, [liveStreamId])

  return {
    roundDetails,
    isRoundDetailsLoading
  }
}

export default useRoundDetailsHook
