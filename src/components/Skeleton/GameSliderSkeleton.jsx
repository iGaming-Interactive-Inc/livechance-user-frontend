import React from 'react'
import Skeleton from './Skeleton'
import './Skeleton.scss'

const CARD_COUNT = 8

const GameSliderSkeleton = () => {
  return (
    <div className='game-slider-skeleton'>
      {Array.from({ length: CARD_COUNT }).map((_, i) => (
        <div key={i} className='game-slider-skeleton__card'>
          <Skeleton variant='rounded' className='game-slider-skeleton__image' />
        </div>
      ))}
    </div>
  )
}

export default GameSliderSkeleton
