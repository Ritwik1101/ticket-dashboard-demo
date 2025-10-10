import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { useStore } from '../store'

export default function Projects({onSelect}:{onSelect?:(id:number)=>void}){
  const [projects, setProjects] = useState<any[]>([])
  const [name, setName] = useState('')
  const fetch = async ()=> {
    const r = await axios.get('https://ticket-dashboard-demo.onrender.com/api/projects')
    setProjects(r.data)
  }
  useEffect(()=>{ fetch() },[])
  const create = async ()=>{
    if(!name) return
    await axios.post('https://ticket-dashboard-demo.onrender.com/api/projects',{name, description: ''})
    setName(''); fetch()
  }
  return (
    <div>
      <h3>Projects</h3>
      <div>
        <input placeholder='New project name' value={name} onChange={e=>setName(e.target.value)} />
        <button onClick={create}>Create</button>
      </div>
      <ul>
        {projects.map(p=> <li key={p.id}><button onClick={()=>onSelect?.(p.id)}>{p.name}</button></li>)}
      </ul>
      {projects.length===0 && <div>No projects yet — create one.</div>}
    </div>
  )
}
