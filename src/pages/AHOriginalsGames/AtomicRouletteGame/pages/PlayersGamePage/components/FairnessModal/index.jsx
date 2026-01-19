import CommonModal from '../../../../../../../components/CommonModal'
import { CommonInput } from '../../../../../../../components/CustomInput'
import RadioTabs from '../../../../../../../components/RadioTabs'
import AtomicRouletteTable from '../../../../common-components/AtomicRouletteTable'
import { FAIRNESS_TABS } from '../../../../utils/constants'
import { useState } from 'react'

const FairnessModal = ({
  showFairnessModal,
  setShowFairnessModal,
  isGameRunning,
  betAmount,
  setAmountLock,
  rouletteGameSetting,
  betDetailsMap,
  setBetDetailsMap,
  selectedChip,
  amountLock,
  setBetDetailsUndoSequence,
  user,
  handleClearBets,
  handleUndoLastChip,
  betLock
}) => {
  const [activeTab, setActiveTab] = useState('seeds')
  return (
    <CommonModal
      show={showFairnessModal}
      onClose={() => setShowFairnessModal(false)}
      title={
        <span>
          <img src='/assets/images/fairness.svg' alt='fairness' style={{ verticalAlign: 'middle', marginRight: '8px', width: '15px' }} />
          Fairness
        </span>
                }
      footer
      fairnessModal
    >
      <div className='fairness-content-body'>
        <RadioTabs options={FAIRNESS_TABS} selectedValue={activeTab} onChange={setActiveTab} />
        <form>
          {activeTab === 'seeds' &&
            <div>
              <div>
                <CommonInput
                  label='Last bet number'
                  copyIcon
                  copyIconClass
                  name='text'
                  type='text'
                  placeholder='Last bet number'
                  required
                />
              </div>
              <div>
                <CommonInput
                  label='Last Bet round hash'
                  name='text'
                  type='text'
                  copyIconClass
                  copyIcon
                  placeholder='Last bet round hash'
                />
              </div>
              <div>
                <CommonInput
                  label='Current Round Signature'
                  name='text'
                  type='text'
                  copyIconClass
                  copyIcon
                  placeholder='Current Round Signature'
                />
              </div>
              <p>
                Rotate seed pair
              </p>

              <div>
                <CommonInput
                  label='Next Client Seed (hashed)'
                  name='text'
                  type='text'
                  placeholder='Next Client Seed (hashed)'
                  required
                  copyIcon
                  copyIconClass
                />
                {/* <CommonButton
                  variant='live'
                  label='Go Live'
                  className='w-100'
                  goLive
                  onClick={() => {
                    console.log('console generate new client seed--->')
                  }}
                /> */}
              </div>
            </div>}

          {activeTab === 'verify' &&
            <div className='verify-roulette-table'>
              <AtomicRouletteTable
                isReadOnly
                isGameRunning={false}
                betAmount={betAmount}
                setAmountLock={setAmountLock}
                rouletteGameSetting={rouletteGameSetting}
                betDetailsMap={betDetailsMap}
                setBetDetailsMap={setBetDetailsMap}
                selectedChip={selectedChip}
                amountLock={amountLock}
                setBetDetailsUndoSequence={setBetDetailsUndoSequence}
                auth={!!user}
                handleClearBets={handleClearBets}
                handleUndoLastChip={handleUndoLastChip}
                betLock={betLock}
              />
              <div>
                <CommonInput
                  label='client seed'
                  name='email'
                  type='text'
                  placeholder='Enter Client Seed'
                  required
                />
              </div>
              <div>
                <CommonInput
                  label='Server Seed'
                  name='email'
                  type='text'
                  placeholder='Enter Server Seed'
                />
              </div>
            </div>}
        </form>
      </div>
    </CommonModal>
  )
}

export default FairnessModal
