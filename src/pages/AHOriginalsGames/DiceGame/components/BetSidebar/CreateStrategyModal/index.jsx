import React from 'react'
import { useForm } from 'react-hook-form'
import * as yup from 'yup'
import { useTranslation } from 'react-i18next'
import { useDispatch, useSelector } from 'react-redux'
import { v4 as uuidv4 } from 'uuid'
import { yupResolver } from '@hookform/resolvers/yup'
import ErrorMessage from '../../../../../../components/ErrorMessage'
import { createStrategy, setSelectedStrategy } from '../../../../../../redux-store/redux-slices/strategy'

const CreateStrategyModal = (props) => {
  const { setShowCreateStrategyModal, setShowBetConditionModal } = props
  const { t } = useTranslation('diceGame')
  const dispatch = useDispatch()
  const { strategies } = useSelector(state => state.strategy)

  const schema = yup.object().shape({
    strategyName: yup.string().required(t('createStrategy.require'))
      .notOneOf(strategies?.map(strategy => strategy?.label), t('createStrategy.already'))
  })

  const {
    handleSubmit,
    register,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(schema),
    mode: 'all'
  })

  const handleCreateStrategy = (values) => {
    const newStrategy = {
      label: values?.strategyName,
      isDefault: false,
      blocks: [{
        id: uuidv4(),
        type: 'bets',
        on: {
          type: 'every',
          value: 0,
          betType: 'bet',
          profitType: 'profit'
        },
        do: {
          type: 'addToAmount',
          value: 0
        }
      }]
    }
    dispatch(createStrategy(newStrategy))
    dispatch(setSelectedStrategy(values?.strategyName))
    setShowCreateStrategyModal(false)
    setShowBetConditionModal(true)
  }

  return (
    <>
      {/* Advanced Bet modal */}
      <div
        className='modal fade show'
        id='advanced_bet_modal'
        style={{ display: 'block' }}
        onClick={() => setShowCreateStrategyModal(false)}
      >
        <div className='modal-dialog modal-dialog-centered'>
          <div
            className='modal-content' onClick={(e) => {
              e.stopPropagation()
            }}
          >
            <div className='modal-header py-3 border-0 px-4'>
              <h5 className='modal-title fs-5 text-white ms-2'><img src='/assets/images/dice/new/equalizer-control.png' alt='Img' className='me-2 mb-1' /> {t('createStrategy.title')}</h5>
              <button
                type='button'
                className='btn-close btn-close-white small'
                onClick={() => {
                  setShowCreateStrategyModal(false)
                }}
              />
            </div>
            <div className='modal-body p-4'>
              <form onSubmit={handleSubmit(handleCreateStrategy)}>
                <div className='form-group mb-4'>
                  <label htmlFor='strategy_name' className='text-white fw-bold mb-2 px-1'>{t('createStrategy.name')}<span className='text-danger ms-1'>*</span></label>
                  <input
                    type='text'
                    className='form-control'
                    id='strategyName'
                    name='strategyName'
                    {...register('strategyName')}
                  />
                  {errors && errors.strategyName && (
                    <ErrorMessage
                      className='color-red text-danger error-msg ms-2 d-flex'
                      message={errors.strategyName.message}
                    />
                  )}
                </div>
                <button
                  type='submit'
                  className='btn btn-primary w-100 py-2 mb-2'
                >
                  {t('createStrategy.submit')}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default React.memo(CreateStrategyModal)
