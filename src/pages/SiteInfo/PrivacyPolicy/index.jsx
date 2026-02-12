import React from 'react'
import PrivacyPolicyContent from '../../../components/LegalPopups/PrivacyPolicyContent'
import '../../../components/LegalPopups/LegalPopups.scss'

const PrivacyPolicy = () => {
  return (
    <main className='main-section my-profile-page container-fluid'>
      <div className='custom-container'>
        <div className='container'>
          {/* <!-- PRIVACY POLICY SECTION START --> */}
          <section className='terms-conditions-section'>
            <h1 className='section-heading'>Privacy Policy</h1>
            <hr className='custom-hr' />
            <div className='legal-content'>
              <PrivacyPolicyContent />
            </div>
          </section>
          {/* <!-- PRIVACY POLICY SECTION END --> */}
        </div>
      </div>
    </main>
  )
}

export default PrivacyPolicy
