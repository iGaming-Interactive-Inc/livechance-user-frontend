import { useState } from 'react'
import { useHistory } from 'react-router-dom'
import { ChatBubbleIcn, GraphUpIcn, StarFilledIcn, StarUnfilledIcn } from '../../icons'
import { ROUTE_PATHS } from '../../utils/constants'
import './style.scss'

const FeedbackPage = () => {
  const history = useHistory()

  const [rating, setRating] = useState(0) // store selected stars (0-10 in your case)
  const [formSubmitted, setFormSubmitted] = useState(false) // State to track form submission
  // Total stars (you had 10)
  const totalStars = 10
  const ShowFormSubmitted = () => {
    return (
      <section>
        <div className='submitted-section'>
          <div className='text-center icon'>
            <GraphUpIcn />
          </div>
          <div>
            <h3>
              Feedback submitted successfully.
            </h3>
            <p>
              Your feedback matters. Thanks for helping us in making LiveChance the best online casino for everyone.
            </p>
            <button
              className='border-0 common-btn w-100'
              onClick={() => {
                history.push(ROUTE_PATHS.HOME)
              }}
            >
              Back to homepage
            </button>
          </div>
        </div>
      </section>
    )
  }
  return (

    <main className='main-section'>
      {
            formSubmitted
              ? <ShowFormSubmitted />
              : (
                <div className='feedback-wrapper'>
                  <div className=''>
                    <div className='row'>
                      <div className='col-lg-6'>
                        <div className='feedback-form-wrapper'>
                          <h2 className='feedback-subtitle'> <ChatBubbleIcn /> Your voice counts</h2>
                          <h1 className='feedback-title'>Are you enjoying LiveChance Casino?</h1>
                          <p className='feedback-title-para'>Your feedback matters! We use player feedback to enhance the overall atmosphere and experience at LiveChance Casino. Please give detailed feedback below!</p>

                          <form action='#'>
                            <div className='form-group mb-4'>
                              <label className='form-label'>Rate your experience *</label>
                              <div className='star-card-wrapper'>
                                {[...Array(totalStars)].map((_, index) => {
                                  const starValue = index + 1
                                  return (
                                    <span
                                      key={index}
                                      onClick={() => setRating(starValue)}
                                      style={{ cursor: 'pointer' }}
                                    >
                                      {starValue <= rating
                                        ? (
                                          <StarFilledIcn />
                                          )
                                        : (
                                          <StarUnfilledIcn className='unfilled-star' />
                                          )}
                                    </span>
                                  )
                                })}
                              </div>
                            </div>

                            <div className='form-group'>
                              <label className='form-label'>Detailed feedback *</label>
                              <textarea className='form-control detail-textarea' placeholder='Enter your email' />
                            </div>

                            <div className='form-group'>
                              <button
                                type='button'
                                className='btn secondary-btn-color w-100'
                                onClick={() => {
                                  setFormSubmitted(true)
                                }}
                              >
                                Send feedback
                              </button>
                            </div>
                          </form>
                        </div>
                      </div>

                      <div className='col-lg-6'>
                        <figure className='m-0 feedback-right-img'>
                          <img src='assets/images/png/feedback-img.png' alt='thumbnails' />
                        </figure>
                      </div>
                    </div>
                  </div>
                </div>
                )
          }
    </main>

  )
}

export default FeedbackPage
