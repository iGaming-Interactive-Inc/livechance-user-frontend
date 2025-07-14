const fs = require('fs')
const path = require('path')

const iconsDir = path.join(__dirname, 'icons')
const indexFilePath = path.join(iconsDir, 'index.jsx')

// Convert file name to PascalCase
const toPascalCase = (str) => {
  return str
    .replace(/[-_]/g, ' ') // Replace - or _ with space
    .replace(/(?:^\w|[A-Z]|\b\w)/g, (char) => char.toUpperCase()) // Capitalize first letter of each word
    .replace(/\s+/g, '') // Remove spaces
    .replace(/\..+$/, '') // Remove file extension
}

// Get all SVG files in the /icons directory
const svgFiles = fs.readdirSync(iconsDir).filter((file) => file.endsWith('.svg'))

// Generate import and export statements
const imports = svgFiles
  .map((file) => {
    const componentName = toPascalCase(path.basename(file, '.svg'))
    const exportName = `${componentName}Icon` // Append 'Icon' to the component name
    return `import { ReactComponent as ${exportName} } from './${file}';`
  })
  .join('\n')

const exportStatements = `\nexport {\n  ${svgFiles
  .map((file) => `${toPascalCase(path.basename(file, '.svg'))}Icon`)
  .join(',\n  ')}\n};`

// Combine the imports and export statements
const finalContent = `${imports}\n${exportStatements}`

// Write to the index.jsx file
fs.writeFileSync(indexFilePath, finalContent, 'utf8')

console.log('✅ SVG components generated successfully in index.jsx with PascalCase names!')
