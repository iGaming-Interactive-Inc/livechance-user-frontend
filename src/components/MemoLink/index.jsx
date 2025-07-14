import React, { memo } from 'react'
import { Link } from 'react-router-dom'

function MemoLink ({ to, children, ...rest }) {
  return (
    <Link to={to} {...rest}>
      {children}
    </Link>
  )
}

export default memo(MemoLink)
