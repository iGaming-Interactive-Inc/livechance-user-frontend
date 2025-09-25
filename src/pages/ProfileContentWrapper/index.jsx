import React from 'react'
// import ProfilePicUpload from '../../components/ProfilePicUpload'
import 'react-phone-input-2/lib/style.css'
// import { useSelector } from 'react-redux'
// import QrCode from '../QrCode'
// import ProfileSideNavigator from '../ProfileWrapper/ProfileSideNavigator'
// import WalletInfoSection from './walletInfoSection'
// import { useLocation } from 'react-router-dom'
// import Loader from '../../components/Loader'
import './profile.scss'
import { QuestionIcn, RocketLaunchIcn, SquareClockIcn, StreamlineIcn } from '../../icons'
import { useSelector } from 'react-redux'


const ProfileContentWrapper = (props) => {
  



const { user, selectedWallet, wallets } = useSelector((state) => state.user)



const liveStatsData=useSelector((state)=>state.games?.liveStatsData)

//Calculating avg payout 
  const avgPayout = liveStatsData.wins > 0 
  ? (liveStatsData?.profit / liveStatsData?.wins).toFixed(2) 
  : 0;

  // const { child: Child } = props

  // const location = useLocation()
  // const { user, qrCodeURl, selectedWallet } = useSelector(state => state.user)
  // const [showPopup, setShowPopup] = useState(false)
  // const [showQrCodePopup, setShowQrCodePopup] = useState(false)
  return (
    <>
      {/* <main className='main-section my-profile-page container-fluid'>
        <div className='container'>
          <div className='row'>
            <ProfileSideNavigator />
            <div className='col-md-8'>
              <section className='profile-details-section'>
                <WalletInfoSection user={user} selectedWallet={selectedWallet} />

                <Suspense fallback={
                  <Loader />
                }
                >
                  {location.pathname === '/profile' ? (<Child user={user} setShowPopup={setShowPopup} setShowQrCodePopup={setShowQrCodePopup} />) : <Child />}
                </Suspense>
              </section>
            </div>
          </div>
        </div>
        {showPopup && <ProfilePicUpload handleClose={setShowPopup} />}
        {showQrCodePopup && (
          <QrCode
            showPopup={showQrCodePopup}
            handleClose={setShowQrCodePopup}
            qrCodeURl={qrCodeURl}
          />
        )}
      </main> */}
      <main className='main-section pt-20'>
        <div className='my-profile-wrapper'>
          <div className='container'>
            <div className='profile-card-wrap mb-4'>
              <div className='row align-items-center'>
                <div className='col-lg-6'>
                  <div className='profile-card-left-content'>
                    <h6 className='profile-title'> Your Profile</h6>
                    <div className='user-details-wrap'>
                      <figure className='profile-thumbnails'>
                        <img src='/assets/images/profile-img.png' alt='profile thumbnails' />
                      </figure>

                      <div className='user-title-wrapper'>
                        <h2>{user?.firstName} {user?.lastName}</h2>
                        <h6>User ID: {user?.id}</h6>
                      </div>
                    </div>

                    <div className='usr-progressbar-wrapper'>
                      <div className='progressbar-title-wrapper'>
                        <h5>Account progress</h5>
                        <h6>level {user?.vipLevel}</h6>
                      </div>
                      <div class='progress-bar-container'><span class='progress-bar' style={{ width: `${user?.vipLevel * 20}%` }}  /></div>
                      <p className='progress-disclaimer'>Level up your game and claim rights to amazing benefits. <br />
                        <strong>Next reward:</strong> 5% cashback
                      </p>
                    </div>
                  </div>
                </div>

                <div className='col-lg-6'>
                  <div className='profile-card-right-content'>
                    <div className='card-widgets isBordered'>
                      <h6 className='card-widgets-title'>Total amount won</h6>
                      <h6 className='card-widgets-subtitle text-success'>{liveStatsData?.profit || 0}<RocketLaunchIcn /> </h6>
                    </div>

                    <div className='card-widgets isBordered'>
                      <h6 className='card-widgets-title'>Biggest win</h6>
                      <h6 className='card-widgets-subtitle text-success'>$500.97 <StreamlineIcn /> </h6>
                    </div>

                    <div className='card-widgets'>
                      <h6 className='card-widgets-title'>Total wins</h6>
                      <h6 className='card-widgets-subtitle '> {liveStatsData?.wins || 0} </h6>
                    </div>

                    <div className='card-widgets'>
                      <h6 className='card-widgets-title'>Avg payout</h6>
                      <h6 className='card-widgets-subtitle '>{avgPayout}</h6>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className='profile-card-wrap bonus-card-wrap'>
              <h6 className='profile-title'> Bonus Stats</h6>
              <div className='bonus-stats-card'>
                <div className='row m-0 '>
                  <div className='bonus-claimed-card'>
                    <h6 class='card-widgets-title'>Total bonus claimed</h6>
                    <h6 class='card-widgets-subtitle'>$1024.42</h6>
                    <div className='learn-more-link-wrap text-center'>
                      <a href='#' className='learn-more-link'><QuestionIcn /> Learn more</a>
                    </div>
                  </div>

                  <div className='how-works-wrap'>
                    <h6 class='card-widgets-title'>How does it work?</h6>
                    <ul>
                      <li className='stepper-card'>
                        <span className='step-counte'>
                          <h2>1</h2>
                        </span>
                        <h6 class='card-widgets-title mb-1 fw-600'>Play our games</h6>
                        <p className='step-para'>Original games <br /> bring more points.</p>
                      </li>

                      <li className='step-lines' />

                      <li className='stepper-card'>
                        <span className='step-counte'>
                          <h2>2</h2>
                        </span>
                        <h6 class='card-widgets-title mb-1 fw-600'>Earn bonus points</h6>
                        <p className='step-para'>You win points for <br /> each game.</p>
                      </li>

                      <li className='step-lines' />

                      <li className='stepper-card'>
                        <span className='step-counte'>
                          <h2>3</h2>
                        </span>
                        <h6 class='card-widgets-title mb-1 fw-600'>Claim amazing rewards</h6>
                        <p className='step-para'>You win points for <br /> each game.</p>
                      </li>
                    </ul>
                  </div>
                </div>

                {/* <div className='col-md-12'>
                  <a href='#' className='learn-more-link'><QuestionIcn /> Learn more</a>
                </div> */}
              </div>

              <div className='bonus-widgets-wrap'>
                <div className='card-widgets'>
                  <h6 className='card-widgets-title'>Registration bonus</h6>
                  <h6 className='card-widgets-subtitle fw-600'>$235.97</h6>
                </div>

                <div className='card-widgets'>
                  <h6 className='card-widgets-title'>Total deposit bonus</h6>
                  <h6 className='card-widgets-subtitle fw-600'>$235.97</h6>
                </div>

                <div className='card-widgets'>
                  <h6 className='card-widgets-title'>Total cashback</h6>
                  <h6 className='card-widgets-subtitle fw-600'>$235.97</h6>
                </div>

                <div className='card-widgets'>
                  <h6 className='card-widgets-title'>Other bonus</h6>
                  <h6 className='card-widgets-subtitle fw-600'>$235.97</h6>
                </div>

                <div className='card-widgets'>
                  <h6 className='card-widgets-title'>Pending rewards</h6>
                  <h6 className='card-widgets-subtitle text-warning fw-600'>$165.97 <SquareClockIcn /> </h6>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  )
}

export default ProfileContentWrapper
