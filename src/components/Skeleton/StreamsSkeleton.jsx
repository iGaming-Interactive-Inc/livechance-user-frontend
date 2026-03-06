import React from 'react'
import Skeleton from './Skeleton'
import './Skeleton.scss'

const CARD_COUNT = 4

const StreamsSkeleton = () => {
  return (
    <div className='streams-skeleton'>
      <div className='streams-skeleton__header'>
        <div className='streams-skeleton__header-left'>
          <Skeleton variant='rounded' width={120} height={24} />
          <Skeleton variant='rounded' width={60} height={16} />
        </div>
        <Skeleton variant='rounded' width={130} height={36} />
      </div>
      <div className='streams-skeleton__cards'>
        {Array.from({ length: CARD_COUNT }).map((_, i) => (
          <div key={i} className='streams-skeleton__card'>
            <Skeleton variant='rectangular' className='streams-skeleton__card-image' />
            <div className='streams-skeleton__card-info'>
              <Skeleton variant='rounded' width='60%' height={14} />
              <Skeleton variant='rounded' width='40%' height={12} />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default StreamsSkeleton
