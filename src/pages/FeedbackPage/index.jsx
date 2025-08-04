import React from 'react'
import './style.scss'
import { ChatBubbleIcn, StarFilledIcn, StarUnfilledIcn } from '../../icons'

const FeedbackPage = () => {
  return (
    <main className='main-section'>
      <div className='feedback-wrapper'>
        <div className='container'>
          <div className='row'>
            <div className='col-lg-6'>
              <div className='feedback-form-wrapper'>
                <h2 className='feedback-subtitle'> <ChatBubbleIcn /> Your voice counts</h2>
                <h1 className='feedback-titel'>Are you enjoying LiveChance Casino?</h1>
                <p className='feedback-title-para'>Your feedback matters! We use player feedback to enhance the overall atmosphere and experience at LiveChance Casino. Please give detailed feedback below!</p>

                <form action='#'>
                  <div className='form-group mb-4'>
                    <label className='form-label'>Rate your experiance *</label>
                    <div className='star-card-wrapper'>
                      <StarFilledIcn />
                      <StarFilledIcn />
                      <StarFilledIcn />
                      <StarFilledIcn />
                      <StarFilledIcn />
                      <StarFilledIcn />
                      <StarUnfilledIcn className='unfilled-star' />
                      <StarUnfilledIcn className='unfilled-star' />
                      <StarUnfilledIcn className='unfilled-star' />
                      <StarUnfilledIcn className='unfilled-star' />
                    </div>
                  </div>

                  <div className='form-group'>
                    <label className='form-label'>Detailed feedback *</label>
                    <textarea className='form-control detail-textarea' placeholder='Enter your email' />
                  </div>

                  <div className='form-group'>
                    <button type='button' class='btn secondary-btn-color w-100'>Send feedback</button>
                  </div>
                </form>
              </div>
            </div>

            <div className='col-lg-6'>
              <figure className='m-0 feeback-right-img'>
                <img src='assets/images/png/feedback-img.png' alt='thumbnails' />
              </figure>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}

export default FeedbackPage
