import React, { useEffect, useMemo, useState } from 'react'
import './EventsFilterBar.css'

/*
Props:
- value: { sort: 'attendees-desc'|'attendees-asc'|'date-asc'|'date-desc', category: string }
- onChange: (next) => void
- categories?: string[] optional list of categories to show
*/
export default function EventsFilterBar({ value, onChange, categories }) {
	const [local, setLocal] = useState({ sort: 'date-asc', category: 'all' })

	useEffect(() => {
		if (value) setLocal(v => ({ ...v, ...value }))
	}, [value])

	const cats = useMemo(() => {
		const base = ['all', 'pop', 'rap', 'conference', 'music']
		return ['all', ...Array.from(new Set([...(categories || base).filter(Boolean).map(c => String(c).toLowerCase())]))]
	}, [categories])

	const update = (patch) => {
		const next = { ...local, ...patch }
		setLocal(next)
		onChange?.(next)
	}

	return (
		<div className="filterbar" role="region" aria-label="Events filters">
			<div className="filter-row">
				<label className="filter-control">
					<span className="label">Sort</span>
					<select
						className="select"
						value={local.sort}
						onChange={(e) => update({ sort: e.target.value })}
					>
						<option value="date-asc">Soonest</option>
						<option value="date-desc">Furthest away</option>
						<option value="attendees-desc">Most attendees</option>
						<option value="attendees-asc">Fewest attendees</option>
					</select>
				</label>

				<label className="filter-control">
					<span className="label">Genre/Type</span>
					<select
						className="select"
						value={local.category}
						onChange={(e) => update({ category: e.target.value })}
					>
						{cats.map(c => (
							<option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>
						))}
					</select>
				</label>

				<button className="clear-btn" type="button" onClick={() => update({ sort: 'date-asc', category: 'all' })}>
					Clear
				</button>
			</div>
		</div>
	)
}
