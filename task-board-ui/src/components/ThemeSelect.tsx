import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import Icon from './Icon.tsx'

export type ThemeSelectOption = {
  value: string
  label: string
}

type ThemeSelectProps = {
  ariaLabel: string
  className?: string
  onChange: (value: string) => void
  options: ThemeSelectOption[]
  value: string
}

export default function ThemeSelect({ ariaLabel, className = '', onChange, options, value }: ThemeSelectProps) {
  const menuId = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const optionRefs = useRef<Array<HTMLDivElement | null>>([])
  const selectedIndex = Math.max(options.findIndex((option) => option.value === value), 0)
  const [isOpen, setIsOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(selectedIndex)

  useEffect(() => {
    if (!isOpen) return

    function handlePointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setIsOpen(false)
    }

    document.addEventListener('pointerdown', handlePointerDown)
    optionRefs.current[activeIndex]?.focus()
    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [activeIndex, isOpen])

  function focusOption(index: number) {
    const nextIndex = (index + options.length) % options.length
    setActiveIndex(nextIndex)
    optionRefs.current[nextIndex]?.focus()
  }

  function openMenu() {
    setActiveIndex(selectedIndex)
    setIsOpen(true)
  }

  function closeMenu(restoreFocus = false) {
    setIsOpen(false)
    if (restoreFocus) triggerRef.current?.focus()
  }

  function selectOption(index: number) {
    onChange(options[index].value)
    setActiveIndex(index)
    closeMenu(true)
  }

  function handleTriggerKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      if (!isOpen) openMenu()
      else focusOption(activeIndex + (event.key === 'ArrowDown' ? 1 : -1))
    } else if ((event.key === 'Enter' || event.key === ' ') && !isOpen) {
      event.preventDefault()
      openMenu()
    } else if (event.key === 'Escape' && isOpen) {
      event.preventDefault()
      closeMenu(true)
    }
  }

  function handleOptionKeyDown(event: KeyboardEvent<HTMLDivElement>, index: number) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      focusOption(index + (event.key === 'ArrowDown' ? 1 : -1))
    } else if (event.key === 'Home') {
      event.preventDefault()
      focusOption(0)
    } else if (event.key === 'End') {
      event.preventDefault()
      focusOption(options.length - 1)
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      selectOption(index)
    } else if (event.key === 'Escape') {
      event.preventDefault()
      closeMenu(true)
    } else if (event.key === 'Tab') {
      closeMenu()
    }
  }

  return (
    <div ref={rootRef} className={`theme-select ${className} ${isOpen ? 'theme-select-open' : ''}`}>
      <button
        ref={triggerRef}
        type="button"
        className="theme-select-trigger"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={menuId}
        onClick={() => isOpen ? closeMenu() : openMenu()}
        onKeyDown={handleTriggerKeyDown}
      >
        <span>{options[selectedIndex]?.label ?? ''}</span>
        <Icon name="chevron" size={14} />
      </button>
      {isOpen && (
        <div id={menuId} className="theme-select-menu" role="listbox" aria-label={ariaLabel}>
          {options.map((option, index) => (
            <div
              key={option.value}
              ref={(element) => { optionRefs.current[index] = element }}
              className="theme-select-option"
              role="option"
              aria-selected={option.value === value}
              tabIndex={index === activeIndex ? 0 : -1}
              onClick={() => selectOption(index)}
              onKeyDown={(event) => handleOptionKeyDown(event, index)}
            >
              {option.label}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}