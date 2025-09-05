import React, { memo } from 'react'
import EmblaSlider from '../../pages/EmblaSlider/EmblaSlider'
import '../../pages/EmblaSlider/emblaStyle.scss'
import HomeBanner from '../AHOriginalsGames/HomeBanner/HomeBanner'
// import LiveWins from '../../components/LiveWins/LiveWins'

const HomeBannerSection = () => {
  return (
    <section className='home-banner-section'>
      {/* <LiveWins /> */}
      <HomeBanner />
      <div className=''>
        <EmblaSlider />
      </div>
    </section>
  )
}

export default memo(HomeBannerSection)
