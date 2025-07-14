import React from 'react'
import { v4 as uuidv4 } from 'uuid'
import './style.scss'
import { AllGamesIcon, AtomicRouletteIcon, BaccaratIcon, BlackJackIcon, FavoritesIcon, GameShowsIcon, RecentIcon, RouletteIcon, SlotsIcon } from '../../icons'

const searchBarOptions = [
  {
    id: uuidv4(),
    value: 'allGames',
    name: 'All Games',
    icon: <AllGamesIcon />
  },
  {
    id: uuidv4(),
    value: 'favorites',
    name: 'Favorites',
    icon: <FavoritesIcon />
  },
  {
    id: uuidv4(),
    value: 'recents',
    name: 'Recents',
    icon: <RecentIcon />
  },
  {
    id: uuidv4(),
    value: 'slots',
    name: 'Slots',
    icon: <SlotsIcon />
  },
  {
    id: uuidv4(),
    value: 'baccarat',
    name: 'Baccarat',
    icon: <BaccaratIcon />
  },
  {
    id: uuidv4(),
    value: 'roulette',
    name: 'Roulette',
    icon: <RouletteIcon />
  },
  {
    id: uuidv4(),
    value: 'blackjack',
    name: 'Blackjack',
    icon: <BlackJackIcon />
  },
  {
    id: uuidv4(),
    value: 'gameShows',
    name: 'Game Shows',
    icon: <GameShowsIcon />
  },
  {
    id: uuidv4(),
    value: 'atomicRoulette',
    name: 'Atomic Roulette',
    icon: <AtomicRouletteIcon />
  }

]
export const PopupFilter = ({ selectFilter, handleFilterSelection }) => {
  return (
    <div className='popup-filter-wrapper'>
      <ul>
        {searchBarOptions.map((option) => (
          <li key={option.id}>
            <a
              className={`popup-search-filter-link ${selectFilter === option.value ? 'isActive' : ''}`}
              onClick={(e) => handleFilterSelection(option.value)}
            >
              <span className='popup-search-filter-link-icn'>
                {option.icon}
              </span>
              <span className='popup-search-filter-link-txt'>
                {option.name}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}
