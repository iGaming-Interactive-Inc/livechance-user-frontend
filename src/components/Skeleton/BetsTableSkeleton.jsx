import React from 'react'
import Skeleton from './Skeleton'
import './Skeleton.scss'

const ROW_COUNT = 8

const BetsTableSkeleton = ({ showUserColumn = true }) => {
  return (
    <div className='bets-table-skeleton'>
      {Array.from({ length: ROW_COUNT }).map((_, i) => (
        <div key={i} className='bets-table-skeleton__row'>
          <div className='bets-table-skeleton__cell bets-table-skeleton__cell--game'>
            <Skeleton variant='circular' width={24} height={24} />
            <Skeleton variant='rounded' width={100} height={14} />
          </div>
          {showUserColumn && (
            <div className='bets-table-skeleton__cell bets-table-skeleton__cell--user'>
              <Skeleton variant='circular' width={20} height={20} />
              <Skeleton variant='rounded' width={80} height={14} />
            </div>
          )}
          <div className='bets-table-skeleton__cell bets-table-skeleton__cell--amount'>
            <Skeleton variant='rounded' width={50} height={14} />
            <Skeleton variant='circular' width={20} height={20} />
          </div>
          <div className='bets-table-skeleton__cell bets-table-skeleton__cell--multiplier'>
            <Skeleton variant='rounded' width={40} height={14} />
          </div>
          <div className='bets-table-skeleton__cell bets-table-skeleton__cell--payout'>
            <Skeleton variant='rounded' width={50} height={14} />
            <Skeleton variant='circular' width={20} height={20} />
          </div>
        </div>
      ))}
    </div>
  )
}

export default BetsTableSkeleton
