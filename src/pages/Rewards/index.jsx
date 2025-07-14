import React, { useEffect, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import moment from 'moment'
// import { useTranslation } from 'react-i18next'
import { isDesktop, isMobile, isTablet } from 'react-device-detect'
// import { plus, round } from 'number-precision'
// import AllRanksModal from './components/AllRanks/index'
// import RewardsDetails from './components/RewardsDetails/index'
// import RewardsHeader from './components/RewardsHeader/index'
// import NextRanks from './components/NextRanks/index'
// import RewardCard from './components/RewardCard/index'
// import CalenderCard from './components/CalenderCard/index'
// import { LockIcon } from 'components/ui-kit/Icons/svg/index'
// import { walletBalanceCoins } from 'components/ui-kit/Icons/png/index'
import './components/AllRanks/AllRanks.scss'
import './rewards.scss'
// import { formatPrice, getPrecision } from 'utils/helperFunctions.utils'
// import { Swiper, SwiperSlide } from 'swiper/react'
// import { Navigation } from 'swiper/modules'
import { getAccumulatedBonus, getAllBonus, getSplittedBonus, getTotalRewards } from '../../redux-store/redux/thunk/bonus.thunk'
import { BONUS_TYPES } from '../../utils/constants'
import { formatPrice } from '../../utils/helper'

export default function Rewards () {
  const dispatch = useDispatch()
  // const { t } = useTranslation()
  // const [showAllRanksModal, setShowAllRanksModal] = useState(false)
  const [cashbackBonus, setCashbackBonus] = useState({})
  const [referralBonus, setReferralBonus] = useState({})
  const { totalRewards, splittedBonus, accumulatedBonus, allBonus } = useSelector(state => state.bonus) // allBonus, allRanksDetails
  const { user, referralState } = useSelector((state) => state.user)
  // const [showRewardDetails, setShowRewardsDetails] = useState(false)
  const sliderRef = useRef()
  const SLIDES_TO_SHOW_IN_DESKTOP = 5
  const SLIDES_TO_SHOW_IN_TAB = 3
  const SLIDES_TO_SHOW_IN_MOBILE = 2
  const BONUS_DATE_OFFSET = 7

  console.log('✌️cashbackBonus --->', cashbackBonus)
  console.log('✌️referralBonus --->', referralBonus)
  console.log('totalRewards', totalRewards, accumulatedBonus)

  // const claimUserBonus = bonusInfo => {
  //   // setClaimedBonus(bonusInfo.bonusId)
  //   dispatch(claimBonus(bonusInfo))
  // }
  // TODO THIS FEATURE IS TEMPORARY NOT AVAILABLE
  // const handleClickDayBonus = (dayKey, cardDate) => {
  //   dispatch(claimDayBonus({ dayKey, startDate: cardDate, endDate: cardDate }))
  // }

  // const getDates = useCallback((startDate, endDate) => {
  //   const dates = []
  //   let currentDate = moment.utc(startDate)
  //   const lastDate = moment.utc(endDate)
  //   while (currentDate <= lastDate) {
  //     dates.push(currentDate.format('YYYY-MM-DD'))
  //     currentDate = currentDate.clone().add(1, 'day')
  //   }
  //   return dates
  // }
  // , [])

  // const rewardsSettings = useMemo(
  //   () => ({
  //     modules: [Navigation],
  //     loop: true,
  //     slidesPerGroup: 1,
  //     slidesPerGroupAuto: true,
  //     navigation: {
  //       nextEl: '.rewardsSlider-next',
  //       prevEl: '.rewardsSlider-prev'
  //     },
  //     slidesPerView: 'auto'
  //   }),
  //   []
  // )

  useEffect(() => {
    dispatch(getTotalRewards())
    dispatch(getAccumulatedBonus())
    dispatch(getSplittedBonus({
      startDate: moment().subtract(BONUS_DATE_OFFSET, 'd').format(),
      endDate: moment().add(BONUS_DATE_OFFSET, 'd').format()
    }))
  }, [])

  useEffect(() => {
    if (accumulatedBonus) {
      const [cashbackBonusDetails] = accumulatedBonus?.filter(bonus => bonus?.bonusType === BONUS_TYPES.CASHBACK)
      if (cashbackBonusDetails) {
        setCashbackBonus(cashbackBonusDetails)
      }
    }
  }, [accumulatedBonus])

  useEffect(() => {
    if (!allBonus) {
      dispatch(getAllBonus())
    }
    if (allBonus) {
      const [referralBonusDetails] = allBonus?.bonuses?.filter(bonus => bonus?.bonusType === BONUS_TYPES.REFERRAL)
      if (referralBonusDetails) {
        setReferralBonus(prevState => ({ ...prevState, ...referralBonusDetails }))
      }
    }
  }, [allBonus])

  useEffect(() => {
    if (referralState) {
      setReferralBonus(prevState => ({ ...prevState, bonusAmount: referralState?.affiliatesPendingCommision || 0 }))
    }
  }, [referralState])

  useEffect(() => {
    const currentDateKey = BONUS_DATE_OFFSET + 1
    if (splittedBonus && sliderRef?.current) {
      if (isMobile && (currentDateKey > SLIDES_TO_SHOW_IN_MOBILE)) {
        sliderRef?.current?.swiper.slideTo(currentDateKey - 1)
      }
      if (isTablet && (currentDateKey > SLIDES_TO_SHOW_IN_TAB)) {
        sliderRef?.current?.swiper.slideTo(currentDateKey - 1)
      }
      if (isDesktop && (currentDateKey > SLIDES_TO_SHOW_IN_DESKTOP)) {
        sliderRef?.current?.swiper.slideTo(currentDateKey - 1)
      }
    }
  }, [Object.keys(splittedBonus?.groupedBonuses)?.length])

  return (
    <main className='main-section'>
      <div className='container'>
        <div className='reward-page'>
          <div className='reward-profit-page'>
            <h3>My Profile</h3>
            <div className='profit-detail'>
              <p>{user?.userName}</p>
              <p>USER ID: {user?.id}</p>
              <div className='profit-vip-status'>
                <label>VIP STATUS</label>
                <div className='progress-bar-container'>
                  <span className='progress-bar' />
                </div>
                <p>[ COMING SOON ]</p>
              </div>
            </div>
          </div>
          <div className='reward-statistic-page'>
            <h3>Statistics</h3>
            <div className='reward-data'>
              <div className='reward-top-row'>
                <div>
                  <h3>Total Wins</h3>
                  <p>${formatPrice((+totalRewards?.totalWins)) || '0.00'}</p>
                </div>
                <div>
                  <h3>Total Bets</h3>
                  <p>{(+totalRewards?.totalBets) || '0'}</p>
                </div>
              </div>
              <div>
                <h3>Total Wagered</h3>
                <p>${formatPrice((+totalRewards?.totalWagered)) || '0.00'}</p>
              </div>
            </div>
          </div>
          <div className='reward-bonus-page'>
            <h3>Bonuses</h3>
            <div className='bonus-data'>
              <div>
                <h3>Total Claimed Bonus</h3>
                <p>${formatPrice((+totalRewards?.totalRewarded)) || '0.00'}</p>
              </div>
              <div className='bonus-row'>
                <div>
                  <h3>Total Registration Bonus</h3>
                  <p>${formatPrice(+totalRewards?.registrationBonus) || '0.00'}</p>
                </div>
                <div>
                  <h3>Total Deposit Bonus</h3>
                  <p>${formatPrice(+totalRewards?.depositBonus) || '0.00'}</p>
                </div>
                <div>
                  <h3>Total Cashback</h3>
                  <p>${formatPrice(+totalRewards?.totalCashback) || '0.00'}</p>
                </div>
                <div>
                  <h3>Total Other Bonus</h3>
                  <p>${formatPrice(+totalRewards?.otherBonuses) || '0.00'}</p>
                </div>
                <div>
                  <h3>Total Pending Rewards</h3>
                  <p>${formatPrice(+totalRewards?.totalPendingRewards) || '0.00'}</p>
                </div>
              </div>

            </div>
          </div>
          {/* <RewardsHeader setShowRewardsDetails={setShowRewardsDetails} /> */}
          {/* <section className='reward-section mb-4'>
          <div className='reward-heading mt-1 mb-3 mb-sm-4'>
            <div className='reward-heading-left d-flex'>
              <div className='d-flex align-items-center'>
                <h4>{t('pendingRewards')}:</h4>
                <h3>${parseInt(totalRewards?.totalPendingRewards) ? round(totalRewards?.totalPendingRewards, 2) : '0.00'}</h3>
              </div>
              <p>{t('totalClaimed')}:
                ${totalRewards?.totalRewarded ? round(totalRewards?.totalRewarded, 2) : '0.00'}
              </p>
            </div>

            <div className='reward-heading-right d-none'>
              <a href='javascript:void(0)'>{t('viewPendingRewards')}</a>
            </div>
            <div className='swiper-navigation custom-arrow'>
              <span
                className='swiper-navigation-arrow swiper-navigation-prev rewardsSlider-prev'
              />
              <span
                className='swiper-navigation-arrow swiper-navigation-next rewardsSlider-next'
              />
            </div>
          </div>
          <div className='reward-slider-wrap mt-2'>
            <Swiper ref={sliderRef} {...rewardsSettings}>
              {getDates(moment()?.subtract(BONUS_DATE_OFFSET, 'd'), moment()?.add(BONUS_DATE_OFFSET, 'd'))
                ?.map((date) => {
                  const isToday = moment().startOf('day').isSame(moment.utc(date).startOf('day'), 'day')
                  const bonusForDateSelected = splittedBonus?.groupedBonuses?.[date]
                  const filteredBonus = bonusForDateSelected?.filter(bonus =>
                    bonus?.status === BONUS_STATUS.CLAIMED ||
                      bonus?.status === BONUS_STATUS.READY_TO_CLAIM ||
                      bonus?.status === BONUS_STATUS.EXPIRED ||
                      bonus?.status === BONUS_STATUS.CANCELLED)

                  const totals = bonusForDateSelected?.reduce((acc, element) => {
                    acc.totalAmount = plus((+acc.totalAmount), (+element?.bonusAmount))
                    if (element?.status === BONUS_STATUS.CLAIMED) {
                      acc.claimedAmount = plus((+acc.claimedAmount), (+element?.bonusAmount))
                    }
                    if (element?.status === BONUS_STATUS.READY_TO_CLAIM) {
                      acc.totalClaimableAmount = plus((+acc.totalClaimableAmount), (+element?.bonusAmount))
                    }
                    return acc
                  }, { totalAmount: 0, claimedAmount: 0, totalClaimableAmount: 0 })

                  const claimedBonus = bonusForDateSelected?.filter(bonus =>
                    bonus?.status === BONUS_STATUS.CLAIMED)
                  const isLockedDay = moment(date).isAfter(moment())

                  return (
                    <SwiperSlide key={date}>
                      <div className='reward-slider-item'>
                        <div
                          className={`theme-card d-flex flex-column justify-content-between ${isToday ? 'active' : ''}`}
                        >
                          <div className='reward-top'>
                            <h4>{isToday ? t('today') : moment(date).format('ddd DD')}</h4>
                            <p className='text-center mt-1 m-0'>
                              {totals?.totalAmount
                                ? isLockedDay
                                    ? (
                                      <>
                                        {t('available')}:
                                        <span className='highlight text-green'>
                                          ${totals?.totalAmount
                                          ? formatPrice(getPrecision(+totals?.totalAmount, 2))
                                          : '0.00'}
                                        </span>
                                      </>)
                                    : (
                                      <>
                                        <span className='highlight text-green'>
                                          ${totals?.claimedAmount ? formatPrice(getPrecision((+totals?.claimedAmount), 2)) : '0.00'}
                                        </span>
                                        /${totals?.totalAmount ? formatPrice(getPrecision((+totals?.totalAmount), 2)) : '0.00'}
                                      </>)
                                : '$0.00'}
                            </p>
                          </div>
                          <div className='d-flex justify-content-center flex-wrap reward-action'>
                            {filteredBonus?.slice(0, 6)?.map(bonus =>
                              <React.Fragment key={bonus?.id}>
                                {(bonus?.status === BONUS_STATUS.READY_TO_CLAIM) &&
                                  <CalenderCard
                                    bonus={bonus}
                                    onClick={() => claimUserBonus({ bonusId: bonus?.id, bonusType: bonus?.bonusType })}
                                  />}
                                {(bonus?.status === BONUS_STATUS.CLAIMED) &&
                                  <CalenderCard
                                    bonus={bonus}
                                    onClick={() => {}}
                                  />}
                                {((bonus?.status === BONUS_STATUS.EXPIRED) || ((bonus?.status === BONUS_STATUS.CANCELLED))) &&
                                  <CalenderCard
                                    bonus={bonus}
                                    onClick={() => {}}
                                  />}
                              </React.Fragment>
                            )}
                            {(isLockedDay && totals?.totalAmount) && <img src={walletBalanceCoins} />}
                          </div>

                          {((((filteredBonus?.length === 0) || !filteredBonus) && !totals?.totalAmount)) &&
                            <div className='reward-placeholder'>{t('noRewards')}</div>}

                          <div className='reward-bottom'>
                            {isLockedDay
                              ? <LockIcon className='mb-2' />
                              : (
                                <p
                                  className={`mb-2 text-center ${(!filteredBonus?.length || filteredBonus?.length === 0) && 'd-none'}`}
                                >
                                  {claimedBonus?.length || 0}/{filteredBonus?.length || 0}
                                </p>
                                )}
                          </div>
                        </div>
                      </div>
                    </SwiperSlide>
                  )
                }
                )}
            </Swiper>
          </div>
        </section> */}
          {/* <section className='reward-rank-section'>
          <div className='row'>
          </div>
          <div className='row g-3'>
            <div className='d-block d-lg-none col-md-4 col-lg-3 col-sm-6'>
              <RewardCard
                bonus={cashbackBonus}
              />
            </div>
            {accumulatedBonus
              ?.map(bonus =>
                <div
                  key={bonus?.bonusId}
                  className='col-md-4 col-lg-3 col-sm-6'
                >
                  <RewardCard
                    bonus={bonus}
                  />
                </div>
              )}
          </div>
        </section> */}
        </div>
      </div>
      {/* {showAllRanksModal && <AllRanksModal setOpenAllRanksModal={setShowAllRanksModal} />} */}
      {/* {showRewardDetails && <RewardsDetails setShowRewardsDetails={setShowRewardsDetails} />} */}
    </main>
  )
}
