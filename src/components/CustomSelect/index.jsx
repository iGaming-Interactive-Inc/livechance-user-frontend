import React, { useState, useRef, useEffect } from 'react'
import './CustomSelect.scss'
import { DownIcon, UpIcon } from '../../icons'

const CustomSelect = ({ options, placeholder, value, onChange, icon, className, defaultValue, disabled = false }) => {
  const [isOpen, setIsOpen] = useState(false)
  const [selectedOption, setSelectedOption] = useState(defaultValue || null)
  const [isDropdownAbove, setIsDropdownAbove] = useState(false)
  const dropdownRef = useRef()
  const buttonRef = useRef()

  const calculateDropdownPosition = () => {
    if (!buttonRef.current) return

    const buttonRect = buttonRef.current.getBoundingClientRect()
    const viewportHeight = window.innerHeight
    const dropdownHeight = options.length * 40 // Estimated dropdown height (adjust as needed)

    // Determine if there's enough space below; if not, open upwards
    if (viewportHeight - buttonRect.bottom < dropdownHeight && buttonRect.top > dropdownHeight) {
      setIsDropdownAbove(true)
    } else {
      setIsDropdownAbove(false)
    }
  }

  const handleOptionClick = (option) => {
    setSelectedOption(option)
    setIsOpen(false)
    if (onChange) onChange(option)
  }

  useEffect(() => {
    // Recalculate position when the dropdown is open and the viewport changes
    const handleDynamicReposition = () => {
      if (isOpen) calculateDropdownPosition()
    }

    window.addEventListener('resize', handleDynamicReposition)
    window.addEventListener('scroll', handleDynamicReposition)

    return () => {
      window.removeEventListener('resize', handleDynamicReposition)
      window.removeEventListener('scroll', handleDynamicReposition)
    }
  }, [isOpen])

  useEffect(() => {
    if (isOpen) calculateDropdownPosition()
  }, [isOpen])

  useEffect(() => {
    // Close dropdown when clicking outside
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('click', handleClickOutside)
    return () => document.removeEventListener('click', handleClickOutside)
  }, [])

  useEffect(() => {
    if (value) {
      setSelectedOption(value)
    }
  }, [value])
  return (
    <div className='custom-select w-100' ref={dropdownRef}>
      <button
        className={`select-btn d-flex align-items-center justify-content-between ${className}`}
        onClick={() => setIsOpen((prev) => !prev)}
        ref={buttonRef}
        disabled={disabled}
      >
        {icon}
        <span className='text'>
          {selectedOption?.label || placeholder}
        </span>
        <span className='arrow'>{isOpen ? <UpIcon fill='#fff' /> : <DownIcon fill='#fff' />}</span>
      </button>
      {isOpen && (
        <ul
          className={`select-options ${isDropdownAbove ? 'above' : 'below'}`}
        >
          {options.map((option) => (
            <li
              key={option.value}
              onClick={() => handleOptionClick(option)}
              className={`select-option ${selectedOption?.label === option.value ? 'selected' : ''
                }`}
            >
              {option.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default CustomSelect
