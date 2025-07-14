import React, { memo, useCallback, useEffect, useState } from 'react'

const LazyLoadImage = ({ src, placeholderImg, errorImg, ...props }) => {
  const [imgSrc, setSrc] = useState(placeholderImg || src)

  const onLoad = useCallback(() => {
    setSrc(src)
  }, [src])

  const onError = useCallback(() => {
    setSrc(errorImg || placeholderImg)
  }, [errorImg, placeholderImg])

  useEffect(() => {
    const img = new Image()
    img.addEventListener('load', onLoad)
    img.addEventListener('error', onError)
    img.src = src // Set src after adding event listeners.
    return () => {
      img.removeEventListener('load', onLoad)
      img.removeEventListener('error', onError)
    }
  }, [src, onLoad, onError])

  return <img {...props} alt={imgSrc} src={imgSrc} />
}

export default memo(LazyLoadImage)
