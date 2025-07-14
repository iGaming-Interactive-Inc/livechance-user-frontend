import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useParams } from 'react-router-dom'
import Loader from '../../components/Loader'
import { getAllSiteinfo } from '../../redux-store/redux/thunk/gameSetting'

function SiteInfo () {
  const { pageName } = useParams()
  const dispatch = useDispatch()
  const { loading } = useSelector(state => state.user)
  const { siteInfo } = useSelector(state => state.gameSetting)

  const [currentpage, serCurrentPage] = useState(null)

  useEffect(() => {
    if (!siteInfo) { dispatch(getAllSiteinfo()) }
  }, [])

  useEffect(() => {
    if (siteInfo) {
      const currentPage = siteInfo.filter(info => info.slug === pageName)
      serCurrentPage(currentPage[0])
    }
  }, [siteInfo, pageName])

  return (
    <div>
      {loading && <Loader />}
      {!loading && currentpage && (
        <main className='main-section p-4' style={{ color: 'white' }}>
          <span dangerouslySetInnerHTML={{ __html: currentpage.content }} />
        </main>
      )}
    </div>
  )
}

export default SiteInfo
