import { useEffect, useMemo, useState } from 'react'
import NavBar from '../components/NavBar'
import { app } from '../firebase'
import { getFirestore, collection, query, orderBy, startAt, endAt, getDocs } from 'firebase/firestore'

export default function SearchPage() {
  const [qText, setQText] = useState('')
  const [events, setEvents] = useState([])

  useEffect(() => {
    const load = async () => {
      const db = getFirestore(app)
      // Title prefix search. Requires an index on "title" if your dataset grows.
      const q = qText
        ? query(collection(db, 'events'), orderBy('title'), startAt(qText), endAt(qText + '\uf8ff'))
        : query(collection(db, 'events'), orderBy('title'))
      const snap = await getDocs(q)
      setEvents(snap.docs.map(d => ({ id: d.id, ...d.data() })))
    }
    load()
  }, [qText])

  const results = useMemo(() => events, [events])

  return (
    <div>
      <NavBar />
      <div style={{ maxWidth: 800, margin: '0 auto', padding: '1.5rem' }}>
        <h2>Search events</h2>
        <input
          value={qText}
          onChange={e => setQText(e.target.value)}
          placeholder="Search by title..."
          style={{ width: '100%', padding: 12, fontSize: 16, margin: '12px 0' }}
        />
        <p style={{ opacity: 0.7 }}>{results.length} result(s)</p>
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {results.map(e => (
            <li key={e.id} style={{ padding: 12, border: '1px solid #ddd', borderRadius: 8, marginBottom: 8 }}>
              <div style={{ fontWeight: 600 }}>{e.title}</div>
              <div style={{ fontSize: 14 }}>{e.city ?? '—'}</div>
              <div style={{ fontSize: 14, opacity: 0.8 }}>{e.date ?? ''}</div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
