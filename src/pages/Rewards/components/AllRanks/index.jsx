import React from 'react'
import { useSelector } from 'react-redux'
import Loader from 'components/ui-kit/Loader/index'
import './AllRanks.scss'
import RankItem from 'components/ui-kit/RankItem'
import { LOADER_HANDLER_TYPES } from '../../../../utils/constants'
import CommonPopup from '../../../../components/CommonPopup'

const AllRanksModal = ({ setOpenAllRanksModal }) => {
  // const dispatch = useDispatch()
  const { user } = useSelector(state => state.user)
  const { allRanksDetails, totalRewards } = useSelector((state) => state.bonus)
  const { [LOADER_HANDLER_TYPES.content]: loading } = useSelector(
    (state) => state.loader
  )

  // useEffect(() => {
  //   if (!allRanksDetails) {
  //     dispatch(getAllRanksDetailsOfUser())
  //   }
  // }, [])

  return (
    <CommonPopup
      modalCloseHandler={() => setOpenAllRanksModal(false)}
      id='all-ranks-modal'
      modalBodyClasses='all-ranks-wrap all-ranks-modal'
    >
      <div className='heading-wrap'>
        <p className='modal-title text-white all-ranks-title mb-4'>
          CLUTCH RANKING SYSTEM
        </p>
      </div>
      <div className='body-wrap'>
        {loading
          ? (
            <Loader variant={LOADER_HANDLER_TYPES.content} />
            )
          : (
              allRanksDetails &&
            allRanksDetails?.rankDetails?.map((rank) => (
              <RankItem
                key={rank?.id}
                image={rank?.imageLogo}
                rank={rank?.rank}
                color={rank?.moreDetails?.color}
                totalWager={totalRewards?.totalWager}
                wagerRequirement={rank?.wagerRequirement}
                locked={(+rank?.id) > (+user?.userRank?.id + 1)}
                unlocked={((+user?.userRank?.id) === (+rank?.id)) || ((+rank?.id) < (+user?.userRank?.id))}
                active={((+rank?.id) === (+user?.userRank?.id + 1))}
              />
            ))
            )}
      </div>
    </CommonPopup>
  )
}

export default AllRanksModal
