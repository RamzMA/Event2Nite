import React, { useEffect, useMemo, useState } from 'react'
import './EventsFilterBar.css'

export default function EventsFilterBar({ value, onChange, categories }) {
	const [local, setLocal] = useState({ sort: 'date-asc', category: 'all' })

	useEffect(() => {
		if (value) setLocal(v => ({ ...v, ...value }))
	}, [value])

	const cats = useMemo(() => {
		const standardTypes = [
			'pop', 'rock', 'rap', 'hip-hop', 'jazz', 'classical', 'electronic', 
			'country', 'rnb', 'concert', 'club-night', 'festival', 'conference', 
			'workshop', 'networking', 'exhibition', 'theater', 'comedy-show', 
			'sports-event', 'other'
		]
		return ['all', ...Array.from(new Set([...(categories || standardTypes).filter(Boolean).map(c => String(c).toLowerCase())]))]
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
					<span className="label">Event Type</span>
					<select
						className="select"
						value={local.category}
						onChange={(e) => update({ category: e.target.value })}
					>
						{cats.map(c => (
							<option key={c} value={c}>
								{c === 'all' ? 'All' : 
								 c === 'rnb' ? 'R&B' :
								 c === 'hip-hop' ? 'Hip-Hop' :
								 c === 'club-night' ? 'Club Night' :
								 c === 'comedy-show' ? 'Comedy Show' :
								 c === 'sports-event' ? 'Sports Event' :
								 c.charAt(0).toUpperCase() + c.slice(1)}
							</option>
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
