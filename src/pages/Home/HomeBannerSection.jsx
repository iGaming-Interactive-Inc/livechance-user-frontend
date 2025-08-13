import React, { memo } from 'react'
import EmblaSlider from "../../pages/EmblaSlider/EmblaSlider";
import "../../pages/EmblaSlider/emblaStyle.scss";

const HomeBannerSection = () => {
  return (
    <section className='home-banner-section'>
      <div className=''>
        <EmblaSlider />
      </div>
    </section>
  )
}

export default memo(HomeBannerSection)
