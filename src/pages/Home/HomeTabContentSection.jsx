import React, { useEffect } from 'react'
import HomeSliderSection from './HomeSliderSection'
import { GameFilter } from './homeFilterList'
import { useDispatch, useSelector } from 'react-redux'
import { getAllCasinoGameFromProvider } from '../../redux-store/redux/thunk/Games/casinoGame'
import HomeCasinoGamesSection from './HomeCasinoGamesSection'
import HomeAllGameSliderSection from './HomeAllGameSliderSection'
import HomeProviderSection from './HomeProviderSection'

const offset = 0
const limit = 20
const HomeTabContentSection = ({ selectedFilter }) => {
  const dispatch = useDispatch()
  const { casinoGameList, casinoListLoading } = useSelector(state => state.casinoGame)

  useEffect(() => {
    if (selectedFilter !== GameFilter[5].id && (!casinoGameList?.[selectedFilter]?.rows?.length)) dispatch(getAllCasinoGameFromProvider({ gameCategory: selectedFilter, offset, limit }))
  }, [selectedFilter])

  return (
    <>
      {/* FOR LOBBY */}
      {selectedFilter === GameFilter[5].id && (
        <HomeSliderSection />
      )}
      {selectedFilter === GameFilter[4].id && (
        <>
          <HomeSliderSection allFilter />
          <HomeAllGameSliderSection />
        </>
      )}
      <HomeProviderSection />

      {/* FOR SLOT */}
      {(selectedFilter !== GameFilter[4].id && selectedFilter !== GameFilter[5].id) && (
        <HomeCasinoGamesSection casinoGameList={casinoGameList[selectedFilter] || []} selectedFilter={selectedFilter} casinoListLoading={casinoListLoading} />
      )}
    </>
  )
}

export default HomeTabContentSection
