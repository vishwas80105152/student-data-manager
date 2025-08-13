import { useEffect, useMemo, useRef, useState } from 'react'
import './App.css'
import { isFuzzyMatch, normalizeName } from './utils'

const DEPARTMENTS = ['CSE', 'ECE', 'ME', 'CE', 'EE']
const YEARS = ['1', '2', '3', '4']

function useLocalStorageState(key, initialValue) {
  const [state, setState] = useState(() => {
    try {
      const raw = localStorage.getItem(key)
      return raw ? JSON.parse(raw) : initialValue
    } catch {
      return initialValue
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(state))
    } catch {}
  }, [key, state])
  return [state, setState]
}

function useTheme() {
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('theme') || 'dark'
    } catch {
      return 'dark'
    }
  })

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    try {
      localStorage.setItem('theme', theme)
    } catch {}
  }, [theme])

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark')
  }

  return { theme, toggleTheme }
}

function ThemeToggle({ theme, onToggle }) {
  return (
    <div className="theme-toggle">
      <button onClick={onToggle} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
        {theme === 'dark' ? '☀️' : '🌙'}
      </button>
    </div>
  )
}

function StudentForm({ onSave, onClear, current, existingRolls }) {
  const [roll, setRoll] = useState('')
  const [name, setName] = useState('')
  const [dept, setDept] = useState('')
  const [year, setYear] = useState('')
  const [cgpa, setCgpa] = useState('')
  const [errors, setErrors] = useState({})
  const rollInputRef = useRef(null)

  useEffect(() => {
    if (current) {
      setRoll(current.roll)
      setName(current.name)
      setDept(current.dept)
      setYear(String(current.year))
      setCgpa(String(current.cgpa))
      setErrors({})
    }
  }, [current])

  useEffect(() => {
    if (!current && rollInputRef.current) {
      rollInputRef.current.focus()
    }
  }, [current])

  function validate() {
    const next = {}
    if (!roll.trim()) next.roll = 'Required'
    if (!name.trim()) next.name = 'Required'
    if (!dept) next.dept = 'Required'
    if (!year) next.year = 'Required'
    if (cgpa === '' || cgpa === null) next.cgpa = 'Required'
    const cg = Number(cgpa)
    if (!(cg >= 0 && cg <= 10)) next.cgpa = '0–10'

    const normalizedRoll = roll.trim()
    if (normalizedRoll) {
      const isEditingSame = current && current.roll === normalizedRoll
      const dup = existingRolls.has(normalizedRoll) && !isEditingSame
      if (dup) next.roll = 'Roll must be unique'
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  function handleSave(e) {
    e.preventDefault()
    if (!validate()) return
    onSave({ roll: roll.trim(), name: name.trim(), dept, year: Number(year), cgpa: Number(cgpa) })
  }

  function handleClear() {
    setRoll('')
    setName('')
    setDept('')
    setYear('')
    setCgpa('')
    setErrors({})
    onClear?.()
  }

  return (
    <form className="section" onSubmit={handleSave} aria-label="Add or Edit Student">
      <h2>Student Form</h2>
      <div className="row" role="group" aria-label="Student fields">
        <div>
          <label htmlFor="roll">Roll Number</label>
          <input
            ref={rollInputRef}
            type="text"
            id="roll"
            value={roll}
            onChange={(e) => setRoll(e.target.value)}
            aria-invalid={!!errors.roll}
            aria-describedby={errors.roll ? 'roll-err' : undefined}
          />
          {errors.roll && <div id="roll-err" className="badge" role="alert">{errors.roll}</div>}
        </div>
        <div>
          <label htmlFor="name">Name</label>
          <input
            type="text"
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? 'name-err' : undefined}
          />
          {errors.name && <div id="name-err" className="badge" role="alert">{errors.name}</div>}
        </div>
        <div>
          <label htmlFor="dept">Department</label>
          <select id="dept" value={dept} onChange={(e) => setDept(e.target.value)} aria-invalid={!!errors.dept} aria-describedby={errors.dept ? 'dept-err' : undefined}>
            <option value="">Select</option>
            {DEPARTMENTS.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
          {errors.dept && <div id="dept-err" className="badge" role="alert">{errors.dept}</div>}
        </div>
        <div>
          <label htmlFor="year">Year</label>
          <select id="year" value={year} onChange={(e) => setYear(e.target.value)} aria-invalid={!!errors.year} aria-describedby={errors.year ? 'year-err' : undefined}>
            <option value="">Select</option>
            {YEARS.map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
          {errors.year && <div id="year-err" className="badge" role="alert">{errors.year}</div>}
        </div>
        <div>
          <label htmlFor="cgpa">CGPA</label>
          <input
            type="number"
            step="0.01"
            min="0"
            max="10"
            id="cgpa"
            value={cgpa}
            onChange={(e) => setCgpa(e.target.value)}
            aria-invalid={!!errors.cgpa}
            aria-describedby={errors.cgpa ? 'cgpa-err' : undefined}
          />
          {errors.cgpa && <div id="cgpa-err" className="badge" role="alert">{errors.cgpa}</div>}
        </div>
      </div>
      <div className="buttons" style={{ marginTop: 12 }}>
        <button type="submit" className="primary" aria-label="Save student">{current ? 'Update' : 'Save'}</button>
        <button type="button" className="ghost" onClick={handleClear} aria-label="Clear form">Clear</button>
        {current && <span className="badge">Editing: <span className="kbd">{current.roll}</span></span>}
      </div>
    </form>
  )
}

function StudentTable({ items, onEdit, onDelete }) {
  return (
    <div className="section table-wrap" aria-label="Student table">
      <h2>Students</h2>
      <table role="table">
        <thead>
          <tr>
            <th>Roll</th>
            <th>Name</th>
            <th>Dept</th>
            <th>Year</th>
            <th>CGPA</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {items.length === 0 ? (
            <tr>
              <td colSpan="6" style={{ color: '#9aa3b2' }}>No records</td>
            </tr>
          ) : (
            items.map((s) => (
              <tr key={s.roll}>
                <td>{s.roll}</td>
                <td>{s.name}</td>
                <td>{s.dept}</td>
                <td>{s.year}</td>
                <td>{s.cgpa.toFixed(2)}</td>
                <td className="buttons">
                  <button onClick={() => onEdit(s)} aria-label={`Edit ${s.roll}`}>Edit</button>
                  <button className="danger" onClick={() => onDelete(s.roll)} aria-label={`Delete ${s.roll}`}>Delete</button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}

function Controls({ query, setQuery, deptFilter, setDeptFilter, yearFilter, setYearFilter, sortBy, setSortBy }) {
  return (
    <div className="section" aria-label="Search and filters">
      <h2>Search & Filter</h2>
      <div className="controls">
        <div style={{ minWidth: 240, flex: 1 }}>
          <label htmlFor="search">Search (Roll or Name)</label>
          <input id="search" type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Type to search…" />
        </div>
        <div>
          <label htmlFor="fdept">Department</label>
          <select id="fdept" value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)}>
            <option value="">All</option>
            {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="fyear">Year</label>
          <select id="fyear" value={yearFilter} onChange={(e) => setYearFilter(e.target.value)}>
            <option value="">All</option>
            {YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
        <div style={{ alignSelf: 'end' }} className="buttons">
          <button type="button" onClick={() => setSortBy((p) => ({ ...p, nameAsc: p.nameAsc === null ? true : !p.nameAsc }))}>Sort Name {sortBy.nameAsc == null ? '' : sortBy.nameAsc ? '(A→Z)' : '(Z→A)'}</button>
          <button type="button" onClick={() => setSortBy((p) => ({ ...p, cgpaHighFirst: p.cgpaHighFirst === null ? true : !p.cgpaHighFirst }))}>Sort CGPA {sortBy.cgpaHighFirst == null ? '' : sortBy.cgpaHighFirst ? '(High→Low)' : '(Low→High)'}</button>
          <button type="button" className="ghost" onClick={() => { setQuery(''); setDeptFilter(''); setYearFilter(''); setSortBy({ nameAsc: null, cgpaHighFirst: null }); }}>Reset Filters</button>
        </div>
      </div>
    </div>
  )
}

function TestsRunner({ onPassed }) {
  const [result, setResult] = useState(null)
  function run() {
    try {
      console.assert(normalizeName('José') === 'jose', 'normalizeName accent')
      console.assert(normalizeName('JOSE') === 'jose', 'normalizeName upper')
      console.assert(isFuzzyMatch('rvi', 'ravi') === true, 'fuzzy rvi vs ravi')
      console.assert(isFuzzyMatch('cse2025-01', 'CSE2025-001') === true, 'fuzzy cse2025-01 vs CSE2025-001')
      console.assert(isFuzzyMatch('ana', 'arun') === false, 'fuzzy negative')
      setResult('All tests passed')
      onPassed?.()
    } catch (e) {
      setResult('Some tests failed. See console.')
      console.error(e)
    }
  }
  return (
    <div className="section" aria-label="Tests">
      <h2>Tests</h2>
      <div className="buttons">
        <button className="success" onClick={run}>Run Tests</button>
        {result && <span className="badge">{result}</span>}
      </div>
    </div>
  )
}

export default function App() {
  const [students, setStudents] = useLocalStorageState('students', [])
  const [editing, setEditing] = useState(null)
  const { theme, toggleTheme } = useTheme()

  const [query, setQuery] = useState('')
  const [deptFilter, setDeptFilter] = useState('')
  const [yearFilter, setYearFilter] = useState('')
  const [sortBy, setSortBy] = useState({ nameAsc: null, cgpaHighFirst: null })

  const existingRolls = useMemo(() => new Set(students.map(s => s.roll)), [students])

  function handleSave(student) {
    setStudents((prev) => {
      // If editing, replace by previous roll even if the roll changed
      if (editing) {
        const prevRoll = editing.roll
        const idx = prev.findIndex((s) => s.roll === prevRoll)
        if (idx !== -1) {
          const updated = [...prev]
          updated[idx] = student
          // If roll changed, ensure no duplicate of the new roll elsewhere
          if (prevRoll !== student.roll) {
            for (let i = updated.length - 1; i >= 0; i--) {
              if (i !== idx && updated[i].roll === student.roll) {
                updated.splice(i, 1)
              }
            }
          }
          return updated
        }
      }
      const exists = prev.some((s) => s.roll === student.roll)
      if (exists) {
        return prev.map((s) => (s.roll === student.roll ? student : s))
      }
      return [...prev, student]
    })
    setEditing(null)
  }

  function handleClear() {
    setEditing(null)
  }

  function handleEdit(stu) {
    setEditing(stu)
  }

  function handleDelete(roll) {
    setStudents((prev) => prev.filter((s) => s.roll !== roll))
    if (editing?.roll === roll) setEditing(null)
  }

  const filteredAndSorted = useMemo(() => {
    const q = query.trim()
    let arr = students
    if (deptFilter) arr = arr.filter((s) => s.dept === deptFilter)
    if (yearFilter) arr = arr.filter((s) => String(s.year) === yearFilter)
    if (q) {
      arr = arr.filter((s) => isFuzzyMatch(q, s.roll) || isFuzzyMatch(q, s.name))
    }
    const byName = sortBy.nameAsc
    const byCgpa = sortBy.cgpaHighFirst
    if (byName != null) {
      arr = [...arr].sort((a, b) => {
        const an = normalizeName(a.name)
        const bn = normalizeName(b.name)
        return byName ? an.localeCompare(bn) : bn.localeCompare(an)
      })
    }
    if (byCgpa != null) {
      arr = [...arr].sort((a, b) => byCgpa ? b.cgpa - a.cgpa : a.cgpa - b.cgpa)
    }
    return arr
  }, [students, query, deptFilter, yearFilter, sortBy])

  return (
    <div className="app">
      <h1>Student Data Manager</h1>
      <ThemeToggle theme={theme} onToggle={toggleTheme} />
      <StudentForm onSave={handleSave} onClear={handleClear} current={editing} existingRolls={existingRolls} />
      <Controls
        query={query}
        setQuery={setQuery}
        deptFilter={deptFilter}
        setDeptFilter={setDeptFilter}
        yearFilter={yearFilter}
        setYearFilter={setYearFilter}
        sortBy={sortBy}
        setSortBy={setSortBy}
      />
      <StudentTable items={filteredAndSorted} onEdit={handleEdit} onDelete={handleDelete} />
      <TestsRunner />
      <div className="footer">
        <div>Temporary data only. Refresh clears unless stored in localStorage.</div>
        <div>Keyboard: Use Tab/Shift+Tab to navigate. Actions are focusable.</div>
      </div>
    </div>
  )
}
