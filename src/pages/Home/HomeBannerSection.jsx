import { memo } from 'react'
import HomeBanner from '../../components/HomeBanner/HomeBanner'
import LiveWins from '../../components/LiveWins/LiveWins'
import '../../pages/EmblaSlider/emblaStyle.scss'

const HomeBannerSection = () => {
  return (
    <section className='home-banner-section'>
      <LiveWins />
      <HomeBanner />
      {/* <div className=''>
        <EmblaSlider />
      </div> */}
    </section>
  )
}

export default memo(HomeBannerSection)
