import React from 'react'
import RulesContent from '../../../components/LegalPopups/RulesContent'
import '../../../components/LegalPopups/LegalPopups.scss'

const Rules = () => {
  return (
    <main className='main-section my-profile-page container-fluid'>
      <div className='custom-container'>
        <div className='container'>
          {/* <!-- RULES SECTION START --> */}
          <section className='terms-conditions-section'>
            <h1 className='section-heading'>Official Sweeps Rules</h1>
            <hr className='custom-hr' />
            <div className='legal-content'>
              <RulesContent />
            </div>
          </section>
          {/* <!-- RULES SECTION END --> */}
        </div>
      </div>
    </main>
  )
}

export default Rules
