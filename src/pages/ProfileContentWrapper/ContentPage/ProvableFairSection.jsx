import React from 'react'
import { useTranslation } from 'react-i18next'

const ProvableFairSection = () => {
  const { t } = useTranslation('profile')

  return (
    <div className='profile-details-card'>

      <img src='/assets/images/stock-images/my-profile-bg-details-top.png' className='img-fluid mx-auto d-block bg-top' alt='My Profile Details BG' />
      <img src='/assets/images/stock-images/my-profile-bg-details-center.png' className='img-fluid mx-auto d-block bg-center' alt='My Profile Details BG' />
      <img src='/assets/images/stock-images/my-profile-bg-details-bottom.png' className='img-fluid mx-auto d-block bg-bottom' alt='My Profile Details BG' />

      <div className='content-box'>
        <div className='upper-details-box'>
          <div className='basic-details-box'>
            <h1 className='section-title'>{t('profileSideNavigator.ProvablyFair')}</h1>
            <p className='pera-text text-center mb-4'>{t('ProvablyFair.subTitle')}</p>
            <div className='fair-game-box'>
              <div className='img-box'>
                <img src='/assets/images/svg/next-client.svg' className='img-fluid' alt='Next Client Img' />
              </div>
              <div className='text-box'>
                <h6 className='title-text'>Next client(your) seed:</h6>
                <p className='text'>Round result is determined form combination of server seed and first 3 bets of the round.</p>
              </div>
            </div>
            <div className='list-box mx-0'>
              <div className='list-item'>
                <div className='row g-3 w-100'>
                  <div className='col-lg-6'>
                    <div className='form-check'>
                      <input className='form-check-input' type='radio' name='nextClientRadio' id='randomRadio' checked />
                      <label className='form-check-label' htmlFor='randomRadio'>Random on every new game</label>
                    </div>
                  </div>
                  <div className='col-lg-6'>
                    <div className='input-group btnAfter'>
                      <input type='text' className='form-control form-control-sm form-icon form-copy' placeholder='Refer Link' aria-describedby='button-addon1' value='https://BitPlay.net/register?r=PRO96421216' />
                      <button type='button' className='addonBtn' id='button-addon1'>
                        <img src='/assets/images/svg/icon-copy.svg' className='img-fluid' alt='Copy Icon' />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className='list-box mx-0'>
              <div className='list-item'>
                <div className='row g-3 w-100'>
                  <div className='col-lg-6'>
                    <div className='form-check'>
                      <input className='form-check-input' type='radio' name='nextClientRadio' id='manuallyRadio' />
                      <label className='form-check-label' htmlFor='manuallyRadio'>Enter manually</label>
                    </div>
                  </div>
                  <div className='col-lg-6 d-flex'>
                    <div className='input-group btnAfter me-2'>
                      <input type='text' className='form-control form-control-sm form-icon form-copy' placeholder='Refer Link' aria-describedby='button-addon1' value='https://BitPlay.net/register?r=PRO96421216' />
                      <button type='button' className='addonBtn' id='button-addon1'>
                        <img src='/assets/images/svg/icon-copy.svg' className='img-fluid' alt='Copy Icon' />
                      </button>
                    </div>
                    <button className='btn mainBtn btn-sm'>Change</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <hr className='custom-hr' />
        <div className='lower-details-box'>
          <div className='basic-details-box'>
            <div className='row g-3'>
              <div className='col-lg-4 col-md-6 mb-3'>
                <div className='fair-game-box m-0'>
                  <div className='img-box'>
                    <img src='/assets/images/svg/next-server.svg' className='img-fluid' alt='Next Server Img' />
                  </div>
                  <div className='text-box'>
                    <h6 className='title-text'>Next server seed:</h6>
                  </div>
                </div>
              </div>
              <div className='col-lg-4 col-md-6 mb-3'>
                <div className='input-group btnAfter'>
                  <input type='text' className='form-control form-control-sm form-icon form-copy' placeholder='Refer Link' aria-describedby='button-addon1' value='https://BitPlay.net/register?r=PRO96421216' />
                  <button type='button' className='addonBtn' id='button-addon1'>
                    <img src='/assets/images/svg/icon-copy.svg' className='img-fluid' alt='Copy Icon' />
                  </button>
                </div>
              </div>
            </div>
            <div className='list-box mt-3'>
              <div className='list-item'>
                <p className='pera-text'>You can check fairness of each bet from bets history</p>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}

export default ProvableFairSection
