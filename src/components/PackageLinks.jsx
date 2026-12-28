import { useState } from 'react'
import { ArrowUpRight, Heart } from 'lucide-react'

const key = 'ztour.favorites'
const readFavorites = () => {
  try {
    const list = JSON.parse(localStorage.getItem(key) || '[]')
    return Array.isArray(list) ? list.filter(id => typeof id === 'string') : []
  } catch {
    return []
  }
}

export default function PackageLinks({ pkg }) {
  const [saved,setSaved] = useState(() => readFavorites().includes(pkg.id))
  const [error,setError] = useState(false)
  function toggle() {
    const next = new Set(readFavorites())
    if(saved)next.delete(pkg.id)
    else next.add(pkg.id)
    try {
      localStorage.setItem(key, JSON.stringify([...next]))
      setSaved(!saved)
      setError(false)
    } catch {
      setError(true)
    }
  }
  return (
    <div className="galaxy-actions">
      <a href={'#package?id='+encodeURIComponent(pkg.id)+"&fly=1"}>Open package <ArrowUpRight size={14}/></a>
      <button onClick={toggle} aria-pressed={saved} aria-label={`Favorite ${pkg.packageName}`} title={saved?'Remove from favorites':'Save to favorites'}>
        <Heart size={17} fill={saved?'currentColor':'none'}/>
      </button>
      {error && <small role="alert">Unable to save on this device.</small>}
    </div>
  )
}
