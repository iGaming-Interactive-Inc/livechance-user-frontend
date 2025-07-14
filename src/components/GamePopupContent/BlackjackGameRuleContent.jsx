import React from 'react'

const GameRuleContent = () => {
  return (
    <div className='content-wrap content-wrap-border'>
      <div className='content-box content-border'>
        <h5 className='title-text'>Rules</h5>
        <ol className='list-text mb-0'>
          <li className='text-item'>Unlimited decks in play</li>
          <li className='text-item'>Insurance is an optional side bet only available when the dealers reveals an Ace face card.</li>
          <li className='text-item'>If both the player and the dealer have natural blackjack, then the result is a push.</li>
          <li className='text-item'>If the dealer has natural blackjack, game concludes and insurance is paid if taken.</li>
          <li className='text-item'>You can only split once.</li>
          <li className='text-item'>You cannot hit on split aces.</li>
          <li className='text-item'>You can double on any first two cards.</li>
          <li className='text-item'>You can double on a split.</li>
          <li className='text-item'>Dealer stands on soft 17.</li>
        </ol>
      </div>
    </div>
  )
}

export default GameRuleContent
