import React from 'react'
import { useTranslation } from 'react-i18next'

const GameRuleContent = ({ game, gameMaxBet }) => {
  const { t } = useTranslation('gameCommon')

  const RULES = {
    dice: [
      t('gameInfoSection.dice.rule1'),
      t('gameInfoSection.dice.rule2'),
      t('gameInfoSection.dice.rule3'),
      t('gameInfoSection.dice.rule4', { gameMaxBet })
    ],
    crash: [
      t('gameInfoSection.crash.rule1'),
      t('gameInfoSection.crash.rule2'),
      t('gameInfoSection.crash.rule3'),
      t('gameInfoSection.crash.rule4', { gameMaxBet })
    ],
    roulette: [
      t('gameInfoSection.roulette.rule1'),
      t('gameInfoSection.roulette.rule2')
    ],
    blackjack: [
      t('gameInfoSection.blackjack.rule1'),
      t('gameInfoSection.blackjack.rule2'),
      t('gameInfoSection.blackjack.rule3'),
      t('gameInfoSection.blackjack.rule4'),
      t('gameInfoSection.blackjack.rule5'),
      t('gameInfoSection.blackjack.rule6'),
      t('gameInfoSection.blackjack.rule7'),
      t('gameInfoSection.blackjack.rule8'),
      t('gameInfoSection.blackjack.rule9')
    ]
  }
  return (
    <div className='content-wrap content-wrap-border'>
      <div className='content-box content-border'>
        <h5 className='title-text'>{t('gameInfoSection.title')}</h5>
        <ol className='list-text mb-0'>
          {RULES[game]?.map(rule => (
            <li className='text-item' key={rule}>{rule}</li>
          ))}
        </ol>
      </div>
    </div>
  )
}

export default GameRuleContent
