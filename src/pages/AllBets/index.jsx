import React, { useCallback } from 'react'
import { setShowSideBetList } from '../../redux-store/redux-slices/settings'
import './bets.scss'
import { BlackjackIcon, CloseXIcon, CrashIcon, DiceIcon, HiddenIcon, RedirectIcon, RouletteIcon } from '../../icons'
import { useDispatch, useSelector } from 'react-redux'

const AllBets = () => {
  const { showSideBetList } = useSelector(state => state?.settings)
  const dispatch = useDispatch()
  const handleSideBetListToggle = useCallback(() => {
    dispatch(setShowSideBetList(!showSideBetList))
  }, [showSideBetList])

  return (
    <section className='bets-section open-bets'>
      <div className='card'>
        <div className='card-header'>
          <div className='btn-box'>
            {/* <div className='dropdown language-dropdown mx-md-auto me-auto'>
              <button className='btn text-btn' type='button' id='dropdownMenuButton1' data-bs-toggle='dropdown' aria-expanded='false'>
                <span className='icon'>
                  <img src='/assets/images/stock-images/united-kingdom.jpg' className='img-fluid' alt='Icon' />
                </span>
                <span className='text'>English</span>
              </button>
              <ul className='dropdown-menu' aria-labelledby='dropdownMenuButton1'>
                <li>
                  <a className='dropdown-item'>
                    <span className='icon'>
                      <img src='/assets/images/stock-images/united-kingdom.jpg' className='img-fluid' alt='Icon' />
                    </span>
                    <span className='text'>English</span>
                  </a>
                </li>
              </ul>
            </div> */}
            {/* <button type='button' className='btn text-btn desktop-btn'>
              <RedirectIcon />
            </button> */}           
            <button type='button' className='btn text-btn desktop-btn' onClick={handleSideBetListToggle}>
              <CloseXIcon />
            </button>
          </div>
        </div>
        <div className='card-body'>
          <ul className='nav nav-pills mb-3' id='pills-tab' role='tablist'>
            <li className='nav-item' role='presentation'>
              <button className='nav-link active' id='pills-my-bets-tab' data-bs-toggle='pill' data-bs-target='#pills-my-bets' type='button' role='tab' aria-controls='pills-my-bets' aria-selected='true'>My Bets</button>
            </li>
            <li className='nav-item' role='presentation'>
              <button className='nav-link' id='pills-all-bets-tab' data-bs-toggle='pill' data-bs-target='#pills-all-bets' type='button' role='tab' aria-controls='pills-all-bets' aria-selected='false'>All Bets</button>
            </li>
            <li className='nav-item' role='presentation'>
              <button className='nav-link' id='pills-high-rollers-tab' data-bs-toggle='pill' data-bs-target='#pills-high-rollers' type='button' role='tab' aria-controls='pills-high-rollers' aria-selected='false'>High Rollers</button>
            </li>
          </ul>

          <div className='tab-content' id='pills-tabContent'>
            <div className='tab-pane fade show active' id='pills-my-bets' role='tabpanel' aria-labelledby='pills-my-bets-tab'>
              <div className='table-wrap'>
                <div className='table-responsive'>
                  <table className='table table-striped table-default'>
                    <thead>
                      <tr>
                        <th scope='col'>Player</th>
                        <th scope='col'>Game</th>
                        <th scope='col'>Multiplier</th>
                        <th scope='col'>Win</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>
                          <div className='text-box justify-content-start'>
                            <span className='icon'>
                              <HiddenIcon />
                            </span>
                            <span className='text'>Hidden</span>
                          </div>
                        </td>
                        <td>
                          <div className='text-box justify-content-start'>
                            <span className='icon'>
                              <BlackjackIcon className='icon-blackjack' />
                            </span>
                            <span className='text'>AH Blackjack</span>
                          </div>
                        </td>
                        <td>
                          <div className='text-box justify-content-center'>
                            <span className='text'>3x</span>
                          </div>
                        </td>
                        <td>
                          <div className='text-box justify-content-end'>
                            <span className='text'>0.117 ETH</span>
                            <span className='icon'>
                              <img src='/assets/images/stock-images/currency-eth.png' className='img-fluid' alt='Icon' />
                            </span>
                          </div>
                        </td>
                      </tr>
                      <tr>
                        <td>
                          <div className='text-box justify-content-start'>
                            <span className='icon'>
                              <HiddenIcon />
                            </span>
                            <span className='text'>Hidden</span>
                          </div>
                        </td>
                        <td>
                          <div className='text-box justify-content-start'>
                            <span className='icon'>
                              <DiceIcon className='icon-dice' />
                            </span>
                            <span className='text'>AH Dice</span>
                          </div>
                        </td>
                        <td>
                          <div className='text-box justify-content-center'>
                            <span className='text'>3x</span>
                          </div>
                        </td>
                        <td>
                          <div className='text-box justify-content-end'>
                            <span className='text'>0.117 ETH</span>
                            <span className='icon'>
                              <img src='/assets/images/stock-images/currency-eth.png' className='img-fluid' alt='Icon' />
                            </span>
                          </div>
                        </td>
                      </tr>
                      <tr>
                        <td>
                          <div className='text-box justify-content-start'>
                            <span className='icon'>
                              <HiddenIcon />
                            </span>
                            <span className='text'>Hidden</span>
                          </div>
                        </td>
                        <td>
                          <div className='text-box justify-content-start'>
                            <span className='icon'>
                              <CrashIcon className='icon-crash' />
                            </span>
                            <span className='text'>AH Crash</span>
                          </div>
                        </td>
                        <td>
                          <div className='text-box justify-content-center'>
                            <span className='text'>3x</span>
                          </div>
                        </td>
                        <td>
                          <div className='text-box justify-content-end'>
                            <span className='text'>0.117 ETH</span>
                            <span className='icon'>
                              <img src='/assets/images/stock-images/currency-eth.png' className='img-fluid' alt='Icon' />
                            </span>
                          </div>
                        </td>
                      </tr>
                      <tr>
                        <td>
                          <div className='text-box justify-content-start'>
                            <span className='icon'>
                              <HiddenIcon />
                            </span>
                            <span className='text'>Hidden</span>
                          </div>
                        </td>
                        <td>
                          <div className='text-box justify-content-start'>
                            <span className='icon'>
                              <RouletteIcon className='icon-roulette' />
                            </span>
                            <span className='text'>AH Roullette</span>
                          </div>
                        </td>
                        <td>
                          <div className='text-box justify-content-center'>
                            <span className='text'>3x</span>
                          </div>
                        </td>
                        <td>
                          <div className='text-box justify-content-end'>
                            <span className='text'>0.117 ETH</span>
                            <span className='icon'>
                              <img src='/assets/images/stock-images/currency-eth.png' className='img-fluid' alt='Icon' />
                            </span>
                          </div>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div className='tab-pane fade' id='pills-all-bets' role='tabpanel' aria-labelledby='pills-all-bets-tab'>All Bets</div>

            <div className='tab-pane fade' id='pills-high-rollers' role='tabpanel' aria-labelledby='pills-high-rollers-tab'>High Rollers</div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default AllBets
