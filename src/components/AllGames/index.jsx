import React, { memo } from 'react'

import Icon from '../Icon'
import { useAllGames } from './useAllGames'
import './AllGames.scss'
import Loader from '../Loader'
import { LOADER } from '../../utils/constants'

const AllGames = memo(({ navRef, tab, gameName, providerName, gameCategory = '' }) => {
  const {
    items,
    loading,
    isLoggedIn,
    isFavorite,
    gameCategoryImgList,
    fetchMore,
    favoriteGameHandler,
    fetchMoreFavouriteGames,
    onGamePlayRedirect
  } = useAllGames({ navRef, tab, gameName, providerName, gameCategory })

  return (
    <div className='view-all-games-wrapper p-3'>
      {gameCategory &&
        <div className='heading d-flex align-items-center ms-4 my-2 mb-4'>
          {gameCategoryImgList?.find(e => e === gameCategory) && <img style={{ filter: 'invert(100%)' }} height={20} width={20} src={`assets/images/game-catagory/${gameCategory}.svg`} alt={gameCategory} />}
          <p className='mb-0 text-capitalize text-white'>{gameCategory}</p>
        </div>}

      {providerName &&// for provider
        <div className='heading d-flex align-items-center ms-4 my-2 mb-4'>
          <p className='mb-0 text-capitalize text-white'>{providerName}</p>
        </div>}

      {(isFavorite ? items?.rows?.length === 0 : items?.count === 0)
        ? <h5 className='text-center text-white mt-3'> Games Not Found</h5>
        : (
          <div className='wrapper mx-3'>
            {items?.rows?.map((game, idx) => {
              const item = isFavorite
                ? game?.NuxGame
                : game
              return (
                <div key={`view-all-games-${idx}`} className='m-1'>
                  <div className='casino-card'>
                    <img src={item?.imgVertical} alt='Casino' />
                    <div className='overlaywrap' onClick={() => onGamePlayRedirect(item)}>
                      <div className='play-btn'>
                        <img src='/assets/images/casino/play-btn.png' alt='Play Btn' />
                        <p className='m-0'>Play Now</p>
                      </div>
                    </div>
                    {isLoggedIn &&
                      <a
                        href='javascript:void(0)' className='like-icon' onClick={(e) => {
                          favoriteGameHandler(e, item)
                        }}
                      >
                        <Icon name='favourite' fill={game?.isFavorite || isFavorite ? 'red' : 'none'} width='25' height='25' />
                      </a>}
                  </div>
                </div>
              )
            })}
          </div>
          )}

      {loading && <Loader component={LOADER.CONTENT} />}

      <div className='d-flex justify-content-center align-items-center'>
        <div>
          <div className='progress'>
            <div className='progress-bar' role='progressbar' style={{ width: `${(items?.rows?.length / (items?.count) * 100)}%` }} aria-valuenow='0' aria-valuemin='0' aria-valuemax='100' />
          </div>
          <div className='text-white'>
            <small>Displaying {items?.rows?.length} Of {items?.count} Games</small>
          </div>
          <button
            className='btn btn-secondary d-flex mx-auto my-2'
            disabled={items?.rows?.length >= items?.count}
            onClick={() => {
              if (items?.rows?.length < items?.count) {
                if (gameCategory !== 'favourite') {
                  fetchMore()
                } else {
                  fetchMoreFavouriteGames()
                }
              }
            }}
          >
            Load More
          </button>
        </div>
      </div>
    </div>
  )
})

export default AllGames
