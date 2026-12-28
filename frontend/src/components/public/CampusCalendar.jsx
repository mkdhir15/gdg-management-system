import React, { useState, useEffect } from 'react';
import { PillBadge } from '../common/PillBadge';
import { Button } from '../common/Button';
import { eventService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Calendar, Clock, MapPin, Users, CheckCircle2, Search } from 'lucide-react';

export const CampusCalendar = () => {
  const { currentUser } = useAuth();
  const [events, setEvents] = useState([]);
  const [filterType, setFilterType] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    let active = true;
    const loadEvents = async () => {
      const data = await eventService.getEvents();
      if (active) setEvents(data);
    };
    loadEvents();
    return () => {
      active = false;
    };
  }, []);

  const filteredEvents = events.filter((evt) => {
    if (filterType !== 'ALL' && evt.type !== filterType) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        evt.title.toLowerCase().includes(q) ||
        (evt.location && evt.location.toLowerCase().includes(q)) ||
        (evt.description && evt.description.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const handleToggleRsvp = async (event) => {
    if (!currentUser) return;
    const res = await eventService.toggleRsvp(event.id, event.is_registered);
    if (res.success && res.event) {
      setEvents((prev) => prev.map((item) => (item.id === event.id ? res.event : item)));
    }
  };

  const categories = ['ALL', 'Workshop', 'Conference', 'Masterclass'];

  return (
    <section id="events" className="py-16 md:py-24 border-b border-slate-200 dark:border-zinc-800/80 bg-slate-50/50 dark:bg-[#0B0D0E]/60 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 text-left">
          <div className="space-y-3 max-w-2xl">
            <PillBadge variant="red" size="sm" uppercase>
              Campus Calendar
            </PillBadge>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-zinc-100 tracking-tight">
              Open technical events & workshops.
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
              Open sessions hosted at MMDU campus for engineering students, faculty, and developer community members. Reserve your seat and get notified.
            </p>
          </div>

          {/* Search + Category Filter Tabs */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 dark:text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search campus events..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full sm:w-48 pl-8 pr-3 py-1.5 text-xs rounded-full border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121517] text-slate-800 dark:text-zinc-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1A73E8]"
              />
            </div>

            <div className="flex items-center gap-1 p-1 bg-white dark:bg-[#121517] border border-slate-200 dark:border-zinc-800 rounded-full">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setFilterType(cat)}
                  className={`px-3 py-1 text-xs font-semibold rounded-full transition-colors ${
                    filterType === cat
                      ? 'bg-[#1A73E8] text-white shadow-xs'
                      : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200'
                  }`}
                >
                  {cat === 'ALL' ? 'All' : cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Filtered Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
          {filteredEvents.map((event) => {
            const isRsvpd = Boolean(event.is_registered);
            const currentRsvpCount = event.rsvpCount || 0;

            return (
              <div
                key={event.id}
                className="rounded-2xl border border-slate-200 dark:border-zinc-800/80 bg-white dark:bg-[#121517] p-6 flex flex-col justify-between space-y-6 hover:border-slate-300 dark:hover:border-zinc-700 transition-all shadow-xs"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <PillBadge variant="blue" size="xs" uppercase>
                      {event.type}
                    </PillBadge>
                    <span className="text-[11px] font-semibold text-[#0F9D58] flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#0F9D58] animate-pulse" />
                      {event.status || 'Upcoming'}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-slate-900 dark:text-zinc-100 leading-snug">
                    {event.title}
                  </h3>

                  <p className="text-xs text-slate-600 dark:text-zinc-400 line-clamp-3 leading-relaxed">
                    {event.description}
                  </p>

                  <div className="pt-3 border-t border-slate-100 dark:border-zinc-800/60 space-y-2 text-xs text-slate-600 dark:text-zinc-400">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-[#1A73E8] shrink-0" />
                      <span className="font-semibold text-slate-800 dark:text-zinc-200">{event.date}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{event.time}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-[#EA4335] shrink-0" />
                      <span className="truncate">{event.location}</span>
                    </div>
                  </div>
                </div>

                {/* RSVP Bottom Bar */}
                <div className="pt-4 border-t border-slate-100 dark:border-zinc-800/60 flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-zinc-400 font-medium">
                    <Users className="w-3.5 h-3.5 text-slate-400" />
                    <span>
                      {currentRsvpCount} / {event.capacity} seats
                    </span>
                  </div>

                  <Button
                    size="sm"
                    pill
                    variant={isRsvpd ? 'outline' : 'primary'}
                    icon={isRsvpd ? CheckCircle2 : null}
                    onClick={() => handleToggleRsvp(event)}
                  >
                    {isRsvpd ? 'RSVP Confirmed' : 'RSVP Now'}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};
