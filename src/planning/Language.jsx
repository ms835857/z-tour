import { useLang, setLang } from './language'
export default function Language() {
  const t = useLang()
  return (
    <select
      aria-label="Language"
      value={t.index}
      onChange={(e) => setLang(e.target.value)}
      style={{
        border: '1px solid #648582',
        color: 'white',
        background: '#113e40',
        font: '14px system-ui',
        padding: '5px',
        borderRadius: 12,
        maxWidth: 96,
        minHeight: 36,
      }}
    >
      <option value="0">English</option>
      <option value="1" lang="ur">
        اردو
      </option>
      <option value="2">Roman Urdu</option>
    </select>
  )
}
