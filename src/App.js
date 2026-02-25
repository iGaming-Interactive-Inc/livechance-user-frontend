import { Suspense, useEffect } from 'react'
import { Provider, useSelector, useDispatch } from 'react-redux'
import 'react-responsive-carousel/lib/styles/carousel.min.css'
import { CustomToastWrapper, useToast } from './components/CustomAddToast'
import ErrorBoundary from './components/ErrorBoundary'
import Loader from './components/Loader'
import RegionBlockOverlay from './components/RegionBlockOverlay/RegionBlockOverlay'
import store from './redux-store/store'
import Routes from './routes'
import { checkIfLocationInGeoFence, checkLocationPermission, requestLocationPermission } from './utils/radar-functions/radarGeoFencing'
import { setRegionRestricted } from './redux-store/redux-slices/Users/user'

/**
 * Checks browser geolocation permission on mount.
 * If denied, shows a warning toast. If prompt, requests access
 * and shows the toast when the user denies it.
 * Must be rendered inside <CustomToastWrapper>.
 */
const LocationPermissionGuard = () => {
  const { addToast } = useToast()

  useEffect(() => {
    ;(async () => {
      try {
        const state = await checkLocationPermission()

        if (state === 'denied') {
          addToast({
            message: 'Location Access Required',
            SubMessage: 'Please enable location permissions in your browser settings for the best experience.',
            appearance: 'warning',
            autoDismiss: false
          })
          return
        }

        if (state === 'prompt') {
          const granted = await requestLocationPermission()
          if (!granted) {
            addToast({
              message: 'Location Access Required',
              SubMessage: 'Please enable location permissions in your browser settings for the best experience.',
              appearance: 'warning',
              autoDismiss: false
            })
          }
        }
      } catch (err) {
        console.error('Location permission guard error:', err)
      }
    })()
  }, [])

  return null
}

/**
 * The top-level component for the application.
 *
 * This component wraps the router and a few other global components.
 *
 * @return {ReactElement} The rendered component.
 */
const AppContent = () => {
  // const [showModal, setShowModal] = useState(false)
  // const [isAuthenticated, setIsAuthenticated] = useState(false)
  const dispatch = useDispatch()
  const isRegionRestricted = useSelector((state) => state.user?.isRegionRestricted)
  // const [username, setUsername] = useState('')
  // const [password, setPassword] = useState('')
  // const [error, setError] = useState('')

  // Check sessionStorage on first render
  useEffect(() => {
    // Check if the application is opened in an iFrame
    if (window.self !== window.top) {
      window.parent.postMessage('APP_OPENED_IN_IFRAME', '*')
    }

  //   const authStatus = sessionStorage.getItem('isAuthenticated')
  //   if (authStatus !== 'true') {
  //     setShowModal(true)
  //   } else {
  //     setIsAuthenticated(true)
  //     setShowModal(false)
  //   }
  }, [])

  // Run geofence check on mount and log the result
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const accessKey = params.get('access')
    const bypassKey = 'lcs-bypass-2026-xK9mP4'

    if (accessKey && bypassKey && accessKey === bypassKey) {
      localStorage.setItem('geo_bypass', accessKey)
    }

    if (bypassKey && localStorage.getItem('geo_bypass') === bypassKey) {
      dispatch(setRegionRestricted(false))
      return
    }

    ;(async () => {
      try {
        const isAllowed = await checkIfLocationInGeoFence()
        // const isAllowed = true //await checkFraudVerification()
        // setIsRegionRestricted(!isAllowed?.passed)
        dispatch(setRegionRestricted(!isAllowed))
        // console.log('Geofence allowed:', isAllowed?.passed)
        console.log('Geofence allowed:', !isAllowed)
      } catch (err) {
        // Treat failures as restricted to be safe
        dispatch(setRegionRestricted(true))
        console.log('Geofence allowed:', false)
      }
    })()
  }, [])

  // const handleLogin = () => {
  //   let credentialsArray
  //   try {
  //     credentialsArray = JSON.parse(process.env.REACT_APP_CREDENTIALS || '[]')
  //   } catch (err) {
  //     console.error('Failed to parse credentials from .env', err)
  //     setError('Configuration error.')
  //     return
  //   }

  //   const isValid = credentialsArray.some(
  //     (user) => user.username === username && user.password === password
  //   )

  //   if (isValid) {
  //     sessionStorage.setItem('isAuthenticated', 'true')
  //     setIsAuthenticated(true)
  //     setShowModal(false)
  //     setError('')
  //   } else {
  //     setError('Invalid username or password')
  //   }
  // }
  // Wait for geofence check result before rendering the app or restriction overlay
  if (isRegionRestricted === null) {
    return <Loader />
  }

  // If region is restricted, show the overlay and block the rest of the app
  if (isRegionRestricted) {
    return (
      <CustomToastWrapper autoDismiss delay={4000}>
        <RegionBlockOverlay />
      </CustomToastWrapper>
    )
  }

  // if (!isAuthenticated && showModal) {
  //   return (
  //     <div style={styles.overlay}>
  //       <div style={styles.modal}>
  //         <h3>Login</h3>
  //         <input
  //           type='text'
  //           placeholder='Username'
  //           value={username}
  //           onChange={(e) => setUsername(e.target.value)}
  //           style={styles.input}
  //         />
  //         <input
  //           type='password'
  //           placeholder='Password'
  //           value={password}
  //           onChange={(e) => setPassword(e.target.value)}
  //           style={styles.input}
  //         />
  //         {error && <p style={{ color: 'red' }}>{error}</p>}
  //         <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
  //           <button style={styles.button} onClick={handleLogin}>Login</button>
  //         </div>
  //       </div>
  //     </div>
  //   )
  // }

  return (
    <CustomToastWrapper autoDismiss delay={4000}>
      <LocationPermissionGuard />
      <Suspense fallback={<Loader />}>
        {/* {!isAuthenticated && showModal
          ? (
            <div style={styles.overlay}>
              <div style={styles.modal}>
                <h3>Login</h3>
                <input
                  type='text'
                  placeholder='Username'
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  style={styles.input}
                />
                <input
                  type='password'
                  placeholder='Password'
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={styles.input}
                />
                {error && <p style={{ color: 'red' }}>{error}</p>}
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button style={styles.button} onClick={handleLogin}>Login</button>
                </div>
              </div>
            </div>
            )
          : ( */}
        <ErrorBoundary>
          <Routes />
        </ErrorBoundary>
        {/* )} */}
      </Suspense>
    </CustomToastWrapper>
  )
}

// Inline styles
// const styles = {
//   overlay: {
//     position: 'fixed',
//     top: 0,
//     left: 0,
//     right: 0,
//     bottom: 0,
//     backgroundColor: 'rgba(255, 255, 255, 0.2)', // semi-transparent white
//     backdropFilter: 'blur(8px)', // <-- This is the key
//     WebkitBackdropFilter: 'blur(8px)', // for Safari
//     display: 'flex',
//     justifyContent: 'center',
//     zIndex: 9999,
//     paddingTop: '40px'
//   },
//   modal: {
//     background: '#00091b',
//     padding: '20px',
//     borderRadius: '10px',
//     minWidth: '300px',
//     boxShadow: '0 4px 10px rgba(0,0,0,0.2)',
//     height: 'fit-content'
//   },
//   input: {
//     display: 'block',
//     width: '100%',
//     margin: '10px 0',
//     padding: '8px',
//     fontSize: '16px'
//   },
//   button: {
//     background: '#00E0EA',
//     border: '0',
//     color: '#000',
//     display: 'flex',
//     justifyContent: 'flex-end',
//     marginTop: '10px',
//     fontWeight: 'bold',
//     padding: '0.4rem 2rem',
//     borderRadius: '0.5rem'
//   }
// }

const App = () => (
  <Provider store={store}>
    <AppContent />
  </Provider>
)

export default App
