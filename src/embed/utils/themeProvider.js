const hexToRgb = (hex) => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
      }
    : null
}

const lighten = (hex, amount) => {
  const rgb = hexToRgb(hex)
  if (!rgb) return hex
  const r = Math.min(255, rgb.r + Math.round(255 * amount))
  const g = Math.min(255, rgb.g + Math.round(255 * amount))
  const b = Math.min(255, rgb.b + Math.round(255 * amount))
  return `rgb(${r}, ${g}, ${b})`
}

const withOpacity = (hex, opacity) => {
  const rgb = hexToRgb(hex)
  if (!rgb) return hex
  return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${opacity})`
}

export const applyEmbedTheme = (params = {}) => {
  const {
    primaryColor = '#000000',
    accentColor = '#00E0EA',
    backgroundColor
  } = params

  const bgColor = backgroundColor || primaryColor
  const style = document.documentElement.style

  // Primary color overrides
  style.setProperty('--mainColor', primaryColor)
  style.setProperty('--headerBg', primaryColor)
  style.setProperty('--mainDarkColor', primaryColor)

  // Background color overrides
  style.setProperty('--sideBarBg', bgColor)
  style.setProperty('--mainDark100', bgColor)
  style.setProperty('--inputBg', lighten(bgColor, 0.05))

  // Accent color overrides
  style.setProperty('--secondaryButtonColor', accentColor)
  style.setProperty('--secondaryOpacity100', withOpacity(accentColor, 0.1))
  style.setProperty('--secondaryOpacity200', withOpacity(accentColor, 0.2))
  style.setProperty('--secondaryOpacity300', withOpacity(accentColor, 0.3))
  style.setProperty('--secondaryOpacity400', withOpacity(accentColor, 0.4))
  style.setProperty('--secondaryOpacity500', withOpacity(accentColor, 0.5))
}

export const resetEmbedTheme = () => {
  const style = document.documentElement.style
  const props = [
    '--mainColor', '--headerBg', '--mainDarkColor',
    '--sideBarBg', '--mainDark100', '--inputBg',
    '--secondaryButtonColor',
    '--secondaryOpacity100', '--secondaryOpacity200',
    '--secondaryOpacity300', '--secondaryOpacity400', '--secondaryOpacity500'
  ]
  props.forEach(prop => style.removeProperty(prop))
}
