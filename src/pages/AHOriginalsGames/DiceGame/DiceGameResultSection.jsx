import { useDispatch, useSelector } from 'react-redux'
import { isMobile } from 'react-device-detect'
import { BET_RESULT } from '../../../utils/constants/index'
import { getAuthToken } from '../../../utils/common-services/cookie.services'
import { setShowDiceSelectBetHistory } from '../../../redux-store/redux-slices/Games/diceGame'

const DiceGameResultSection = () => {
  const { diceBetHistory } = useSelector((state) => state?.diceGame)
  const betResultHistoryLimit = isMobile ? 3 : 6
  const isLoggedIn = getAuthToken()
  const dispatch = useDispatch()

  return (
    <>
      <div className='bet-chips-box'>
        {diceBetHistory?.rows && [...diceBetHistory?.rows]?.reverse()?.slice(-1 * betResultHistoryLimit)?.map((item, idx) => (
          <button
            type='button'
            key={`dice-game-history-${item?.id || idx}`}
            className={`btn ${item?.result === BET_RESULT.WON ? 'status-win' : 'status-lose'}`}
            onClick={() => {
              if (isLoggedIn) {
                dispatch(setShowDiceSelectBetHistory(item))
              }
            }}
          >
            {item?.winningNumber || '0'}
          </button>
        ))}
      </div>
    </>
  )
}

export default DiceGameResultSection
