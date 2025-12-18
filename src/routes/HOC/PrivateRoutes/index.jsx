import React from 'react'
import { Redirect, useLocation } from 'react-router-dom'

const PrivateRoute = ({ Component, isAuthenticated, child }) => {
  const location = useLocation()

  return isAuthenticated
    ? (
      <Component child={child} />
      )
    : (
      <Redirect
        to={{
          pathname: '/login',
          state: { from: location }
        }}
      />
      )
}

export default PrivateRoute
