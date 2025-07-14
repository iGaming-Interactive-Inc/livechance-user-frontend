import React from 'react'

const PublicRoute = ({ Component, isAuthenticated, child, showHeader = false }) => {
  return (
    <Component child={child} />
  )
}

export default PublicRoute
