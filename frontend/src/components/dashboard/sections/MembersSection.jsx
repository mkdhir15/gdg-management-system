import React, { useState, useEffect } from 'react';
import { SectionPage } from '../SectionPage';

export const MembersSection = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedRole, setSelectedRole] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    let isMounted = true;

    const fetchUsers = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch('/api/auth/users/', {
          credentials: 'same-origin',
          headers: {
            Accept: 'application/json',
          },
        });

        if (response.status === 403) {
          if (isMounted) {
            setError('Access forbidden (403): Only Chapter Leads and Administrators can access member records.');
          }
          return;
        }

        if (!response.ok) {
          if (isMounted) {
            setError(`Failed to retrieve members (Status ${response.status}).`);
          }
          return;
        }

        const data = await response.json();
        const userList = Array.isArray(data?.users)
          ? data.users
          : Array.isArray(data)
          ? data
          : [];

        if (isMounted) {
          setUsers(userList);
        }
      } catch (err) {
        if (isMounted) {
          setError('Backend service unreachable. Verify the Django server is operational.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchUsers();

    return () => {
      isMounted = false;
    };
  }, []);

  const roles = ['ALL', 'ADMIN', 'LEAD', 'MENTOR', 'MENTEE'];

  const filteredUsers = users.filter((u) => {
    const matchesRole =
      selectedRole === 'ALL' || (u?.role || '').toUpperCase() === selectedRole;
    const query = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !query ||
      (u?.name || '').toLowerCase().includes(query) ||
      (u?.email || '').toLowerCase().includes(query);
    return matchesRole && matchesQuery;
  });

  const getRoleBadgeClass = (role) => {
    switch ((role || '').toUpperCase()) {
      case 'ADMIN':
        return 'bg-purple-950/40 text-purple-300 border-purple-800/40';
      case 'LEAD':
        return 'bg-blue-950/40 text-blue-300 border-blue-800/40';
      case 'MENTOR':
        return 'bg-emerald-950/40 text-emerald-300 border-emerald-800/40';
      case 'MENTEE':
      default:
        return 'bg-zinc-800/80 text-zinc-300 border-zinc-700/60';
    }
  };

  return (
    <SectionPage
      title="Members"
      description="Active GDGoC chapter directory fetched directly from the backend authorization service."
      badge="Lead & Admin Only"
    >
      <div className="space-y-4">
        {/* Controls: Search & Role Filter */}
        <div className="p-4 rounded-2xl bg-[#141517] border border-white/10 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          {/* Search Box */}
          <div className="relative flex-1 max-w-sm">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name or email..."
              className="w-full h-9 px-3.5 bg-black/40 border border-white/10 rounded-xl text-xs text-white placeholder-white/30 focus:outline-none focus:border-white/30 transition-colors"
            />
          </div>

          {/* Role Filters */}
          <div className="flex items-center gap-1.5 overflow-x-auto py-1">
            {roles.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setSelectedRole(r)}
                className={`px-3 py-1 rounded-lg text-[11px] font-mono font-medium transition-all ${
                  selectedRole === r
                    ? 'bg-white text-black font-semibold'
                    : 'bg-white/5 text-white/60 hover:bg-white/10 hover:text-white'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        {/* State Display: Loading, Error, Empty, or Table */}
        {loading ? (
          <div className="p-12 rounded-2xl bg-[#141517] border border-white/10 text-center">
            <p className="text-xs sm:text-sm text-white/50">Loading member records...</p>
          </div>
        ) : error ? (
          <div className="p-6 rounded-2xl bg-rose-950/20 border border-rose-500/30 text-rose-300 space-y-1">
            <p className="text-xs font-bold uppercase tracking-wider">Service Response</p>
            <p className="text-xs leading-relaxed">{error}</p>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="p-12 rounded-2xl bg-[#141517] border border-white/10 text-center">
            <p className="text-xs sm:text-sm text-white/50 font-medium">
              {users.length === 0 ? 'Nothing here yet.' : 'No members match the search criteria.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#141517]">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-white/10 bg-black/20 text-white/40 font-mono uppercase text-[10px]">
                <tr>
                  <th className="py-3 px-4">Name</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Email</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-white/80">
                {filteredUsers.map((u, i) => (
                  <tr key={u.id || i} className="hover:bg-white/[0.02] transition-colors">
                    <td className="py-3 px-4 font-medium text-white">{u.name}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-mono border font-semibold ${getRoleBadgeClass(
                          u.role
                        )}`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-[11px] text-white/60">{u.email}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </SectionPage>
  );
};
