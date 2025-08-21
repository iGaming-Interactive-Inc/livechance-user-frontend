import { useState } from 'react'
import { useParams, useHistory } from 'react-router-dom'
import './partnerProgram.scss'

import { GraphUpIcn } from '../../icons'
import { PartnerProgramsTabs, ROUTE_PATHS } from '../../utils/constants'
import PartnerProgramForm from './programForm'

const PartnerPrograms = () => {
  const programTab = PartnerProgramsTabs[0].id
  const { id } = useParams()
  const history = useHistory()

  const [formSubmitted, setFormSubmitted] = useState(false)

  const ShowFormSubmitComponent = () => {
    return (
      <section>
        <div className='submitted-section'>
          <div className='text-center icon'>
            <GraphUpIcn />
          </div>
          <div>
            <h3>
              Form submitted successfully.
            </h3>
            <p>
              Thank you for you submission. We will review your information and get back to you shortly.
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
    <div className='main-container'>
      <section className='affiliate-section'>
        {
        !formSubmitted
          ? (
              id === 'affiliate'
                ? (
                  <div className='d-flex flex-column'>
                    <h3 className='text-white fw-bold my-4 affiliate-heading'>
                      Become An Affiliate
                    </h3>
                    <div className='partnership-card d-flex align-items-center'>
                      <GraphUpIcn />
                      <p className='affiliate-title p-0 m-0'>
                        Get paid to drive traffic to our site.
                      </p>
                    </div>
                  </div>
                  )
                : (
                  <div className='d-flex flex-column'>
                    <h3 className='text-white fw-bold my-4 affiliate-heading'>
                      Become An Early Investor
                    </h3>
                    <div className='partnership-card d-flex align-items-center'>
                      <GraphUpIcn />
                      <p className='affiliate-title p-0 m-0'>
                        Get paid to drive traffic to our site.
                      </p>
                    </div>
                  </div>
                  )
            )
          : (
            <ShowFormSubmitComponent />
            )
        }

        {/* //   <section>
          //     <div className='submitted-section'>
          //       <div className='text-center icon'>
          //         <GraphUpIcn />
          //       </div>
          //       <div>
          //         <h3>
          //           Form submitted successfully.
          //         </h3>
          //         <p>
          //           Thank you for you submission. We will review your information and get back to you shortly.
          //         </p>
          //         <button className='border-0 common-btn w-100'>
          //           Back to homepage
          //         </button>
          //       </div>
          //     </div>

          //     <div className='submitted-section'>
          //       <div className='text-center icon'>
          //         <GraphUpIcn />
          //       </div>
          //       <div>
          //         <h3>
          //           Feedback submitted successfully.
          //         </h3>
          //         <p>
          //           Your feedback matters. Thanks for helping us in making LiveChance the best online casino for everyone.
          //         </p>
          //         <button className='border-0 common-btn w-100'>
          //           Back to homepage
          //         </button>
          //       </div>
          //     </div>
          //   </section>
          //   )}
                // } */}

        {/* {affiliate && (/ */}
        {
          !formSubmitted &&
            <div className='tab-content affiliate-form'>
              {PartnerProgramsTabs.map((tab) => (
                <PartnerProgramForm
                  key={tab.id}
                  id={tab.id}
                  selectedTab={programTab}
                  currentTab={tab.id}
                  name={tab.name}
                  setFormSubmitted={setFormSubmitted}
                />
              ))}
            </div>
        }
      </section>
    </div>
  )
}

export default PartnerPrograms
