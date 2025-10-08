import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { useStore } from './store'
import Projects from './components/Projects'
import Dashboard from './components/Dashboard'
import Login from './components/Login'

export default function App(){
  const email = useStore(s=>s.email)
  return (
    <div style={{fontFamily:'sans-serif', padding:20}}>
      <h1>Ticket Dashboard-Demo</h1>
      {email ? <Dashboard /> : <Login />}
    </div>
  )
}
