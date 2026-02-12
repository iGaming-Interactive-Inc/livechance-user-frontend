import React from 'react'
import TermsOfServiceContent from '../../../components/LegalPopups/TermsOfServiceContent'
import '../../../components/LegalPopups/LegalPopups.scss'

const TermsAndCondition = () => {
  return (

    <main className='main-section my-profile-page container-fluid'>
      <div className='custom-container'>
        <div className='container'>
          {/* <!-- TERMS & CONDITIONS SECTION START --> */}
          <section className='terms-conditions-section'>
            <h1 className='section-heading'>Terms and Conditions</h1>
            <hr className='custom-hr' />
            <div className='legal-content'>
              <TermsOfServiceContent />
            </div>
          </section>
          {/* <!-- TERMS & CONDITIONS SECTION END --> */}
        </div>
      </div>
    </main>
  )
}

export default TermsAndCondition
