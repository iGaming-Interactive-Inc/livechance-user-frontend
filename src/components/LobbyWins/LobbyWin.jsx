import { useState } from 'react'
import { ChipsIcon, NoteIcon } from '../../icons'
import './lobbywin.scss'

const players = Array(12).fill({
  name: 'Rohit',
  amount: 50,
  img: '/assets/images/glow-roulette.svg'
})

const LobbyWin = () => {
  const [activeTab, setActiveTab] = useState('Wins')
  const [selectedCurrency, setSelectedCurrency] = useState('Chips')

  return (
    <>
      <section className='lobby-wins-wrapper'>
        <div className='d-flex justify-content-between align-items-center'>
          <h3 className='mb-3'>
            <img src='/assets/images/live-wins.svg' alt='live-wins' className='me-2' />
            Lobby Wins
          </h3>

          <div className='currency-tab'>
            <ul className='d-flex justify-content-center list-unstyled'>
              <li className={`currency-item ${selectedCurrency === 'Chips' ? 'active' : ''}`} onClick={() => setSelectedCurrency('Chips')}>
                <span className='icon-bg'>
                  <ChipsIcon />
                </span>
              </li>
              <li className={`currency-item ${selectedCurrency === 'Notes' ? 'active' : ''}`} onClick={() => setSelectedCurrency('Notes')}>
                <span className='icon-bg2'>
                  <NoteIcon />
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className='d-flex justify-content-center gap-3 tabs-container'>
          {['Me', 'Wins'].map((tab) => (
            <button
              key={tab}
              className={`tab-btn ${activeTab === tab ? 'active' : ''}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className='data-list'>
          <ul className='list-unstyled m-0'>
            {players.map((player, index) => (
              <li
                key={index}
                className='d-flex justify-content-between align-items-center'
              >
                <p className='m-0'>{player.name}</p>
                <p className='m-0 d-flex gap-2 align-items-center'>
                  <img src={player.img} alt='roulette' />
                  {player.amount}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  )
}

export default LobbyWin
