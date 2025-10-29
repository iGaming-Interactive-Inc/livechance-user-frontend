import LevelCard from '../../common/LevelCard'
import { LEVELS } from '../../../utils/constants'

const LevelUpRewards = ({ user }) => {
  const { level } = user
  const currentLevel = Number(level) || 0
  const futureLevels = LEVELS.filter(l => l.level > currentLevel)

  return (
    <div className='level-up-rewards-container'>
      {futureLevels.map((l, idx) => (
        <LevelCard key={l.level} level={l.level} nextLevel={idx === 0} />
      ))}
    </div>
  )
}

export default LevelUpRewards
