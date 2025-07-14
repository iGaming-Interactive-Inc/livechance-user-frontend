import React from 'react'
import { useSelector } from 'react-redux'

const TopWins = () => {
  const { atomicUserTopWins } = useSelector(state => state.atomicRouletteGame)
  return (
    <div className='win-table'>
      <h2 className='text-white'>
        Wins:
      </h2>
      <div className='table-bg text-white'>
        <table className='table text-white' width='100%'>
          <tbody>
            {
              atomicUserTopWins?.rows?.length > 0
                ? atomicUserTopWins?.rows?.map((item, index) => (
                  <tr key={item?.id}>
                    <td className='border-0'>
                      {item?.user?.userName}
                    </td>
                    <td className='border-0'>
                      --
                    </td>
                    <td className='border-0'>
                      <div className='d-flex align-items-center gap-3 justify-content-end'>
                        <img src='/assets/images/currency/currency-default.png' alt='currency-icon' style={{ width: '1rem' }} />
                        <p className='m-0'>
                          {Number(item?.winningAmount).toFixed(2)}
                        </p>
                      </div>
                    </td>
                  </tr>
                  ))
                : (
                  <tr>
                    <td className='border-0'>
                      -- --
                    </td>
                    <td className='border-0'>
                      --
                    </td>
                    <td className='border-0'>
                      <div className='d-flex align-items-center gap-3 justify-content-end'>
                        <img src='/assets/images/currency/currency-default.png' alt='currency-icon' style={{ width: '1rem' }} />
                        <p className='m-0'>
                          --
                        </p>
                      </div>
                    </td>
                  </tr>
                  )
            }
            {/* <tr>
              <td className='border-0'>
                Jenny Wilson
              </td>
              <td className='border-0'>
                --
              </td>
              <td className='border-0'>
                <div className='d-flex align-items-center gap-3 justify-content-end'>
                  <img src='/assets/images/currency/currency-default.png' alt='currency-icon' style={{ width: '1rem' }} />
                  <p className='m-0'>
                    safjlksdfj
                  </p>
                </div>
              </td>
            </tr>

            <tr>
              <td className='border-0'>
                Jacob Jones
              </td>
              <td className='border-0'>
                --
              </td>
              <td className='border-0'>
                <div className='d-flex align-items-center gap-3 justify-content-end'>
                  <img src='/assets/images/currency/currency-default.png' alt='currency-icon' style={{ width: '1rem' }} />
                  <p className='m-0'>
                    safjlksdfj
                  </p>
                </div>
              </td>
            </tr> */}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default TopWins
