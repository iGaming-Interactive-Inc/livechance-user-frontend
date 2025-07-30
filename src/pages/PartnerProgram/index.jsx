import './partnerProgram.scss'
import { useParams } from 'react-router-dom'

import PartnerProgramForm from './programForm'
import { PartnerProgramsTabs } from '../../utils/constants'
import { GraphUpIcn } from '../../icons'

const PartnerPrograms = () => {
  const programTab = PartnerProgramsTabs[0].id
  const { id } = useParams()

  return (
    <div className='main-container'>
      <section className='wrapper mt-3'>
        {id === 'investor'
          ? (
            <div className='d-flex flex-column'>
              <h3 className='text-white fw-bold my-4 affiliate-heading'>Become An Affiliate</h3>
              <div className='partnership-card d-flex align-items-center'>
                <GraphUpIcn />
                <p className='affiliate-title p-0 m-0'>Get paid to drive traffic to our site.</p>
              </div>
            </div>)
          : (
            <div className='d-flex flex-column'>
              <h3 className='text-white fw-bold my-4 affiliate-heading'>Become An Early Investor</h3>
              <div className='partnership-card d-flex align-items-center'>
                <GraphUpIcn />
                <p className='affiliate-title p-0 m-0'>Get paid to drive traffic to our site.</p>
              </div>
            </div>)
        }
        <div className='tab-content d-flex justify-content-center'>
          {PartnerProgramsTabs.map((tab) => (
            <PartnerProgramForm
              key={tab.id}
              id={tab.id}
              selectedTab={programTab}
              currentTab={tab.id}
              name={tab.name}
            />
          ))}
        </div>
      </section>
    </div>
  )
}

export default PartnerPrograms
