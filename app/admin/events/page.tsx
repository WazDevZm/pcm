"use client"

import { useEffect, useState } from 'react'
import { Plus, Search, Filter, Trash2, Calendar, MapPin, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { PosterField } from '@/components/events/PosterField'
import { listEvents, deleteEvent, setEventPoster } from '@/lib/data/admin'
import { toast } from 'sonner'
import type { Event } from '@/lib/supabase'

export default function EventsDashboard() {
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')

  const categories = [
    { value: 'all', label: 'All Events' },
    { value: 'worship', label: 'Worship' },
    { value: 'outreach', label: 'Outreach' },
    { value: 'study', label: 'Bible Study' },
    { value: 'fellowship', label: 'Fellowship' },
    { value: 'special', label: 'Special Events' }
  ]

  useEffect(() => {
    listEvents()
      .then(setEvents)
      .catch((err: unknown) => setError(err instanceof Error ? err.message : 'Could not load events.'))
      .finally(() => setLoading(false))
  }, [])

  const savePoster = async (id: string, url: string | null) => {
    await setEventPoster(id, url)
    setEvents((prev) => prev.map((x) => (x.id === id ? { ...x, image_url: url } : x)))
  }

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Delete "${title}"? This cannot be undone.`)) return
    setDeletingId(id)
    try {
      await deleteEvent(id)
      setEvents((prev) => prev.filter((x) => x.id !== id))
      toast.success('Event deleted')
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Could not delete event')
    } finally {
      setDeletingId(null)
    }
  }

  const filteredEvents = events.filter(event => {
    const matchesSearch = event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         event.description.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = selectedCategory === 'all' || event.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'worship': return 'bg-violet-50 text-violet-700 ring-violet-200'
      case 'outreach': return 'bg-emerald-50 text-emerald-700 ring-emerald-200'
      case 'study': return 'bg-navy-soft text-navy ring-navy/20'
      case 'fellowship': return 'bg-amber-50 text-amber-700 ring-amber-200'
      case 'special': return 'bg-red-50 text-red-700 ring-red-200'
      default: return 'bg-muted text-muted-foreground ring-border'
    }
  }

  if (loading) {
    return (
      <div className="p-8">
        <div className="animate-pulse">
          <div className="h-8 bg-muted rounded w-64 mb-8"></div>
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-24 bg-muted rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-4 md:p-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold mb-2">Events Management</h1>
          <p className="text-muted-foreground text-sm md:text-base">Manage worship services, outreach programs, and special events</p>
        </div>
        <Button asChild className="bg-green-600 hover:bg-green-700 self-start sm:self-auto">
          <Link href="/admin/events/new">
            <Plus className="w-4 h-4 mr-2" />
            Create Event
          </Link>
        </Button>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 ring-1 ring-red-200 rounded-lg text-sm text-red-700">
          Could not load events: {error}
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search events..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-muted border border-border rounded-lg text-ink placeholder:text-[#8a93a3] focus:outline-none focus:ring-2 focus:ring-navy/20"
          />
        </div>
        
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full sm:w-auto pl-10 pr-8 py-2 bg-muted border border-border rounded-lg text-ink focus:outline-none focus:ring-2 focus:ring-navy/20 appearance-none"
          >
            {categories.map(category => (
              <option key={category.value} value={category.value} className="bg-white">
                {category.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-8">
        <div className="bg-white ring-1 ring-border rounded-lg p-4">
          <div className="text-xl md:text-2xl font-bold">{events.length}</div>
          <div className="text-muted-foreground text-xs md:text-sm">Total Events</div>
        </div>
        <div className="bg-white ring-1 ring-border rounded-lg p-4">
          <div className="text-xl md:text-2xl font-bold">{events.filter(e => new Date(e.date) > new Date()).length}</div>
          <div className="text-muted-foreground text-xs md:text-sm">Upcoming</div>
        </div>
        <div className="bg-white ring-1 ring-border rounded-lg p-4">
          <div className="text-xl md:text-2xl font-bold">{events.reduce((sum, e) => sum + e.current_attendees, 0)}</div>
          <div className="text-muted-foreground text-xs md:text-sm">Total Attendees</div>
        </div>
        <div className="bg-white ring-1 ring-border rounded-lg p-4">
          <div className="text-xl md:text-2xl font-bold">{events.filter(e => e.category === 'worship').length}</div>
          <div className="text-muted-foreground text-xs md:text-sm">Worship Services</div>
        </div>
      </div>

      {/* Events List */}
      <div className="bg-white ring-1 ring-border rounded-lg overflow-hidden">
        <div className="p-4 md:p-6 border-b border-border">
          <h2 className="text-lg font-semibold">All Events ({filteredEvents.length})</h2>
        </div>
        
        <div className="divide-y divide-border">
          {filteredEvents.map((event) => (
            <div key={event.id} className="p-4 md:p-6 hover:bg-canvas transition-colors">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <h3 className="text-base md:text-lg font-semibold text-ink">{event.title}</h3>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ring-1 ${getCategoryColor(event.category)}`}>
                      {event.category}
                    </span>
                  </div>
                  
                  <p className="text-muted-foreground mb-3 line-clamp-2 text-sm">{event.description}</p>
                  
                  <div className="flex flex-wrap items-center gap-3 md:gap-6 text-xs md:text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3 h-3 md:w-4 md:h-4" />
                      <span>{new Date(event.date).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <MapPin className="w-3 h-3 md:w-4 md:h-4" />
                      <span className="truncate max-w-[120px] md:max-w-none">{event.location}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Users className="w-3 h-3 md:w-4 md:h-4" />
                      <span>{event.current_attendees} attendees</span>
                    </div>
                  </div>
                  <div className="mt-4">
                    <PosterField compact title={event.title} value={event.image_url} onChange={(url) => savePoster(event.id, url)} />
                  </div>
                </div>
                
                <div className="flex items-center gap-1 md:gap-2 shrink-0">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleDelete(event.id, event.title)}
                    disabled={deletingId === event.id}
                    aria-label={`Delete ${event.title}`}
                    className="bg-red-50 ring-1 ring-red-200 backdrop-blur border-0 text-red-700 hover:bg-red-100 p-2"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
          
          {filteredEvents.length === 0 && (
            <div className="p-8 md:p-12 text-center">
              <div className="text-muted-foreground mb-4">No events found</div>
              <Button asChild className="bg-green-600 hover:bg-green-700">
                <Link href="/admin/events/new">
                  <Plus className="w-4 h-4 mr-2" />
                  Create Your First Event
                </Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}