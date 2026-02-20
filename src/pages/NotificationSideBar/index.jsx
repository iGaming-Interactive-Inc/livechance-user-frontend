import React, { useCallback, useEffect, memo, useRef } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import './NotificationSideBar.scss'
import { AnnouncementIcn, ClosedIcn, MegaPhone, NotificationDepositeIcn, TrashIcn, WidthdrawSuccessicn } from '../../icons'
import { setShowNotification } from '../../redux-store/redux-slices/settings'
import { capitalize } from 'lodash'
import { SHOW_NOTIFICATIONS } from '../../utils/constants'

const SideNotificationSection = () => {
  const dispatch = useDispatch()
  const { showNotification } = useSelector(state => state?.settings)

  const { announcements } = useSelector(state => state.announcement)

  const topRef = useRef(null)

  const handleScroll = () => {
    topRef.current?.scrollIntoView({ behavior: 'instant' })
  }

  useEffect(() => {
    handleScroll()
  }, [announcements])

  const handleSideBetListClose = useCallback(() => {
    dispatch(setShowNotification(false))
  }, [showNotification])

  return (
    <section className={`notification-area ${(showNotification) ? 'open-bets' : ''}`}>
      <div className='card'>
        <div className='card-header notification-header'>
          <div className='btn-box'>
            <span className='notification-title'>Notifications</span>
            <button type='button' className='closed-sidebar-btn' onClick={handleSideBetListClose}>
              <ClosedIcn />
            </button>
          </div>
        </div>
        <div className='card-body notification-content'>
          {SHOW_NOTIFICATIONS && (
            <div className='notification-content-scroll'>
              <div id='empty-chat' className='empty-chat' ref={topRef} />
              <div className='notification-pinned-wrap'>
                {announcements?.rows?.filter(el => el.isPinned)?.slice(0, 10)?.map(announcement =>
                  <div
                    key={announcement?.id}
                    className='chat-announcement-card d-flex justify-content-between align-items-center'
                  >
                    <p>{`${capitalize(announcement?.title)}: ${announcement?.description}`}</p>
                  </div>)}
              </div>

              <h6 className='new-notify-title'>New notifications</h6>

              <ul>
                <li>
                  <div className='notification-card'>
                    <span className='notification-date'>
                      <span className='notification-status-dot' />Jan 3, 2025, 3:45:21PM
                    </span>

                    <div className='notification-card-header'>
                      <h6>Deposit successful</h6>
                      <button className='trash-btn'><TrashIcn /></button>
                    </div>

                    <div className='notification-card-content'>
                      <div className='msg-icon'>
                        <NotificationDepositeIcn />
                      </div>
                      <div className='msg-content'>
                        <p>Your deposit of $50 has been successfully processed. Founds will appear in your wallet shortly.</p>
                      </div>
                    </div>
                  </div>
                </li>

                <li>
                  <div className='notification-card'>
                    <span className='notification-date'>
                      <span className='notification-status-dot' />Jan 3, 2025, 3:45:21PM
                    </span>

                    <div className='notification-card-header'>
                      <h6>Redemption successful</h6>
                      <button className='trash-btn'><TrashIcn /></button>
                    </div>

                    <div className='notification-card-content'>
                      <div className='msg-icon'>
                        <WidthdrawSuccessicn />
                      </div>
                      <div className='msg-content'>
                        <p>Your redemption of $50 to wallet: 21314....sxspl has been successfully processed. Founds will appear in your wallet shortly.</p>
                      </div>
                    </div>
                  </div>
                </li>

                <li>
                  <h6 className='seen-notify-title'>Seen notifications</h6>

                  <div className='notification-card'>
                    <span className='notification-date'>
                      <span className='notification-status-dot' />Jan 3, 2025, 3:45:21PM
                    </span>

                    <div className='notification-card-header'>
                      <h6>3rd party Games Maintenance</h6>
                      <button className='trash-btn'><TrashIcn /></button>
                    </div>

                    <div className='notification-card-content'>
                      <div className='msg-icon'>
                        <AnnouncementIcn />
                      </div>
                      <div className='msg-content'>
                        <p>We would like to inform you that our service for all third-party slot providers, including slots and live games, will undergo scheduled maintenance.</p>
                        <ul>
                          <li>Wager $500 or more = $5 bonus</li>
                          <li>Wager $500 or more = $5 bonus</li>
                          <li>Wager $500 or more = $5 bonus</li>
                        </ul>
                        <p>Grab your weekly bonus boost every Saturday with LiveChance Casino.</p>
                      </div>
                    </div>
                  </div>
                </li>
              </ul>
            </div>
          )}

          <div className={`notification-empty-content ${SHOW_NOTIFICATIONS ? 'd-none' : ''}`}>
            <MegaPhone />
            <article className='notify-empty-title-wrap'>
              <h6>No Notifications Available</h6>
              <p>Your interactions will appear here</p>
            </article>
          </div>
        </div>
      </div>

    </section>
  )
}

export default memo(SideNotificationSection)
