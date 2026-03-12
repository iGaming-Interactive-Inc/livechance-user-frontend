import React, { Suspense, lazy } from 'react'
import {
  BrowserRouter as Router,
  Route,
  Switch
} from 'react-router-dom'
import CustomRoutes from './routes'
import Loader from '../components/Loader'

const EmbedShell = lazy(() => import('../embed/EmbedShell'))

const Routes = () => {
  return (
    <Router>
      <Suspense fallback={<Loader />}>
        <Switch>
          <Route path='/embed' component={EmbedShell} />
          <Route component={CustomRoutes} />
        </Switch>
      </Suspense>
    </Router>
  )
}

export default Routes
