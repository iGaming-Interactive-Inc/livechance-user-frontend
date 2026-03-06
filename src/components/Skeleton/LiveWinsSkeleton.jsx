import React from 'react'
import Skeleton from './Skeleton'
import './Skeleton.scss'

const ITEM_COUNT = 14
const MOBILE_ITEM_COUNT = 6

const LiveWinsSkeleton = () => {
  const isMobileView = window.innerWidth < 768
  const count = isMobileView ? MOBILE_ITEM_COUNT : ITEM_COUNT

  return (
    <div className='live-wins-skeleton'>
      <Skeleton variant='rounded' className='live-wins-skeleton__header' />
      <div className='live-wins-skeleton__row'>
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className='live-wins-skeleton__item'>
            <Skeleton variant='rounded' className='live-wins-skeleton__circle' />
            <Skeleton variant='rounded' className='live-wins-skeleton__amount' />
          </div>
        ))}
      </div>
    </div>
  )
}

export default LiveWinsSkeleton
