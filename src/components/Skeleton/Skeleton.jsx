import React from 'react'
import './Skeleton.scss'

/**
 * Reusable skeleton component with beat (pulse) animation.
 * @param {string} variant - 'text' | 'circular' | 'rectangular' | 'rounded'
 * @param {string|number} width - CSS width value
 * @param {string|number} height - CSS height value
 * @param {string} className - Additional class names
 * @param {object} style - Additional inline styles
 */
const Skeleton = ({ variant = 'text', width, height, className = '', style = {} }) => {
  const inlineStyle = { ...style }
  if (width) inlineStyle.width = typeof width === 'number' ? `${width}px` : width
  if (height) inlineStyle.height = typeof height === 'number' ? `${height}px` : height

  return (
    <span
      className={`skeleton-beat skeleton-beat--${variant} ${className}`}
      style={inlineStyle}
    />
  )
}

export default Skeleton
