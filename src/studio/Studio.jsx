import { useState, useRef } from 'react'
import {
  ArrowDown,
  ArrowUp,
  Download,
  Upload,
  Plus,
  Trash2,
  X,
  ArrowUpRight,
} from 'lucide-react'
import { destinations } from '../data/destinations'
import { Header } from '../journey/Shell'
import {
  snapshot,
  validate,
  maxStops,
  newId,
  mergeDrafts,
  parseDrafts,
  saveDrafts,
} from './drafts'
import './studio.css'

const places = [...destinations].sort((a, b) => a.name.localeCompare(b.name))
const labels = Object.fromEntries(places.map((d) => [d.id, d.name]))
const options = places.map((d) => (
  <option key={d.id} value={d.id}>
    {d.name}
  </option>
))
const blank = {
  id: '',
  agentName: '',
  packageName: '',
  description: '',
  priceValue: '',
  duration: '3 Days',
  groupSize: '2-8 people',
  destinationId: 'hunza',
  stops: ['islamabad', 'hunza'],
}

function RouteEditor({ stops, onChange }) {
  function move(i, to) {
    const list = [...stops]
    list.splice(to, 0, ...list.splice(i, 1))
    onChange(list)
  }
  return (
    <fieldset>
      <legend>Route stops</legend>
      <p>
        Start at pickup. Include your main destination. Add return stops in
        travel order.
      </p>
      {stops.map((value, i) => (
        <div key={i} className="studio-stop">
          <span>{String(i + 1).padStart(2, '0')}</span>
          <select
            required
            value={value}
            aria-label={'Stop ' + (i + 1)}
            onChange={(e) =>
              onChange(
                stops.map((item, n) => (n === i ? e.target.value : item)),
              )
            }
          >
            <option value="">Choose a stop</option>
            {options}
          </select>
          <button
            type="button"
            disabled={!i}
            aria-label={'Move stop ' + (i + 1) + ' up'}
            onClick={() => move(i, i - 1)}
          >
            <ArrowUp />
          </button>
          <button
            type="button"
            disabled={i === stops.length - 1}
            aria-label={'Move stop ' + (i + 1) + ' down'}
            onClick={() => move(i, i + 1)}
          >
            <ArrowDown />
          </button>
          <button
            type="button"
            disabled={stops.length === 2}
            aria-label={'Remove stop ' + (i + 1)}
            onClick={() => onChange(stops.filter((_, n) => n !== i))}
          >
            <X />
          </button>
        </div>
      ))}
      <button
        type="button"
        disabled={stops.length >= maxStops}
        onClick={() => onChange([...stops, ''])}
      >
        <Plus />
        Add stop
      </button>
    </fieldset>
  )
}

function download(items) {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(items, null, 2)], { type: 'application/json' }),
  )
  const a = document.createElement('a')
  a.href = url
  a.download = 'ztour-drafts.json'
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
}

export default function Studio() {
  const [library, setLibrary] = useState(snapshot)
  const { drafts, error } = library
  const [record, setRecord] = useState(
    () =>
      drafts.find(
        (item) =>
          item.id ===
          new URLSearchParams(location.hash.split('?')[1]).get('id'),
      ) || blank,
  )
  const [dirty, setDirty] = useState(false)
  const [message, setMessage] = useState('')
  const [problem, setProblem] = useState('')
  const file = useRef(null)
  const name = useRef(null)
  function edit(item) {
    if (dirty && !window.confirm('Discard the unsaved changes?')) return
    setRecord(item)
    setDirty(false)
    setMessage('')
    setProblem('')
    history.replaceState(
      history.state,
      '',
      item.id ? '#studio?id=' + item.id : '#studio',
    )
    name.current.focus()
  }
  function change(key, value) {
    setDirty(true)
    setMessage('')
    setProblem('')
    setRecord({ ...record, [key]: value })
  }
  function bind(key) {
    return { value: record[key], onChange: (e) => change(key, e.target.value) }
  }
  function save(event) {
    event.preventDefault()
    try {
      const draft = validate({
        ...record,
        id: record.id || newId(),
        priceValue: Number(record.priceValue),
      })
      const updated = record.id
        ? drafts.map((d) => (d.id === draft.id ? draft : d))
        : [draft, ...drafts]
      setLibrary(saveDrafts(updated, library.text))
      setDirty(false)
      setProblem('')
      setRecord(draft)
      setMessage('Saved on this browser. Preview is ready.')
      history.replaceState(history.state, '', '#studio?id=' + draft.id)
    } catch (e) {
      setProblem(e.message)
    }
  }
  function remove(d) {
    if (
      !window.confirm(
        'Delete “' +
          d.packageName +
          '” from this browser? This cannot be undone.',
      )
    )
      return
    try {
      setLibrary(
        saveDrafts(
          drafts.filter((item) => item.id !== d.id),
          library.text,
        ),
      )
      if (record.id === d.id) {
        setDirty(false)
        setRecord(blank)
        history.replaceState(history.state, '', '#studio')
      }
      setMessage('Draft removed.')
      setProblem('')
    } catch (e) {
      setProblem(e.message)
    }
  }
  async function upload(e) {
    const selected = e.target.files?.[0]
    e.target.value = ''
    if (!selected) return
    try {
      if (selected.size > 1024 * 1024)
        throw Error('Choose a JSON file under 1 MB.')
      const incoming = parseDrafts(await selected.text())
      const next = mergeDrafts(drafts, incoming)
      setLibrary(saveDrafts(next, library.text))
      setProblem('')
      setMessage(
        'Added ' +
          (next.length - drafts.length) +
          ' drafts. Existing packages were preserved.',
      )
    } catch (e) {
      setProblem(
        e instanceof SyntaxError
          ? 'Invalid JSON. Choose an exported Z-Tour draft list.'
          : e.message,
      )
    }
  }
  return (
    <>
      <Header view="studio" />
      <main className="studio">
        <p className="eyebrow">Agency workspace · Local demo</p>
        <h1>Package studio</h1>
        <p>
          Build a sample trip and preview it on this browser. Save a JSON backup
          before clearing site data. Keep personal details out of drafts.
        </p>
        <div className="studio-actions">
          <button onClick={() => edit(blank)} disabled={!!error}>
            <Plus />
            New package
          </button>
          <button onClick={() => file.current.click()} disabled={!!error}>
            <Upload />
            Import JSON
          </button>
          <input
            hidden
            ref={file}
            type="file"
            accept="application/json,.json"
            onChange={upload}
          />
          <button onClick={() => download(drafts)} disabled={!drafts.length}>
            <Download />
            Export JSON
          </button>
        </div>
        {error && <p role="alert">{error}</p>}
        <div className="studio-columns">
          <form onSubmit={save}>
            <fieldset disabled={!!error}>
              <legend>{record.id ? 'Edit package' : 'Create a package'}</legend>
              <div className="studio-fields">
                <label>
                  Package name
                  <input
                    required
                    ref={name}
                    {...bind('packageName')}
                    maxLength={90}
                    placeholder="Autumn in Hunza"
                  />
                </label>
                <label>
                  Agency name
                  <input
                    required
                    {...bind('agentName')}
                    maxLength={80}
                    placeholder="Sample agency"
                  />
                </label>
                <label>
                  Main destination
                  <select {...bind('destinationId')}>{options}</select>
                </label>
                <label>
                  Price per person · PKR
                  <input
                    required
                    type="number"
                    min="1"
                    max="99999999"
                    {...bind('priceValue')}
                    placeholder="35000"
                  />
                </label>
                <label>
                  Duration in days
                  <input
                    required
                    type="number"
                    min="1"
                    max="90"
                    value={record.duration.split(' ')[0]}
                    onChange={(e) =>
                      change('duration', e.target.value + ' Days')
                    }
                  />
                </label>
                <label>
                  Group size
                  <input
                    required
                    {...bind('groupSize')}
                    maxLength={30}
                    placeholder="2-8 people"
                  />
                </label>
              </div>
              <label>
                Trip description
                <textarea
                  required
                  rows="4"
                  maxLength={1200}
                  {...bind('description')}
                  placeholder="Mention overnights, transport, inclusions and extra costs."
                />
              </label>
              <RouteEditor
                stops={record.stops}
                onChange={(items) => change('stops', items)}
              />
              <div className="studio-actions">
                <button className="studio-primary" type="submit">
                  {record.id ? 'Save changes' : 'Save draft'}
                </button>
                {record.id && !dirty && (
                  <a href={'#package?id=' + record.id}>
                    Preview package
                    <ArrowUpRight />
                  </a>
                )}
                {dirty && <small>Unsaved changes</small>}
              </div>
            </fieldset>
            {problem && <p role="alert">{problem}</p>}
            <p role="status">{message}</p>
          </form>
          <aside>
            <h2>Saved drafts · {drafts.length}</h2>
            {!drafts.length && (
              <p>
                Your saved packages will appear here. Local previews only work
                on this browser.
              </p>
            )}
            {drafts.map((d) => (
              <article key={d.id}>
                <h3>{d.packageName}</h3>
                <p>{d.agentName}</p>
                <p>
                  {labels[d.destinationId]} · {d.duration} · PKR{' '}
                  {d.priceValue.toLocaleString('en-US')}
                </p>
                <div className="studio-actions">
                  <button onClick={() => edit(d)}>Edit</button>
                  <a href={'#package?id=' + d.id}>
                    Preview
                    <ArrowUpRight />
                  </a>
                  <button
                    aria-label={'Delete ' + d.packageName}
                    onClick={() => remove(d)}
                  >
                    <Trash2 />
                  </button>
                </div>
              </article>
            ))}
          </aside>
        </div>
      </main>
    </>
  )
}
