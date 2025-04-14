
import * as React from "react"

/**
 * Hook to detect if viewport is mobile sized (less than 768px)
 * @returns {boolean} True if viewport is mobile sized
 */
export function useIsMobile() {
  const [isMobile, setIsMobile] = React.useState<boolean | undefined>(undefined)
  
  // Use the more general useMediaQuery hook under the hood
  return useMediaQuery("(max-width: 768px)")
}

/**
 * Hook to check if a media query matches
 * @param {string} query - CSS media query string
 * @returns {boolean} True if the media query matches
 */
export function useMediaQuery(query: string) {
  const [matches, setMatches] = React.useState(false)

  React.useEffect(() => {
    // Create MediaQueryList object
    const mediaQuery = window.matchMedia(query)
    
    // Define callback for media query state changes
    const handleChange = () => setMatches(mediaQuery.matches)

    // Set initial state
    handleChange()

    // Listen for changes
    mediaQuery.addEventListener('change', handleChange)

    // Cleanup listener on unmount
    return () => {
      mediaQuery.removeEventListener('change', handleChange)
    }
  }, [query])

  return matches
}
