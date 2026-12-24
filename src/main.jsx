import React, { Suspense, lazy, useCallback, useState } from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { RecoilRoot } from 'recoil'

const Room = lazy(() => import('./components/Room.jsx'))

// The room is only the front door. Skip it on phones/tablets, inside the monitor's own frame (or the room nests in itself
// forever), on deep links, and on full-page loads made from within the site (the terminal's "cd /about").
const skipRoom = () =>
  window.innerWidth < 1024 ||
  window.self !== window.top ||
  window.location.pathname !== '/' ||
  window.location.search.includes('desktop') ||
  document.referrer.startsWith(window.location.origin + '/')

function Root() {
  const [entered, setEntered] = useState(skipRoom)
  const enter = useCallback(() => setEntered(true), [])
  // one set of tube lines over the whole screen, so every window and page flickers alike
  if (entered) {
    if (window.self !== window.top) return <App /> // inside the monitor: it is already on screen, so no entry fade
    return <div className="app-fade"><App /><div className="crt-screen" aria-hidden="true" /></div>
  }
  return (
    <Suspense fallback={<div className="fixed inset-0 bg-black" />}>
      <Room onEnter={enter} />
    </Suspense>
  )
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <RecoilRoot>
    <React.StrictMode>
      <Root />
    </React.StrictMode>
  </RecoilRoot>
)
