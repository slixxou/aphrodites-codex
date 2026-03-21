
'use client';

import * as React from 'react';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from 'recharts';
import type { Profile } from '@/lib/types';
import { formatAttribute } from '@/lib/types';
import { getCountryByCode } from '@/lib/countries';

const COLORS = ['#E50914', '#ffffff', '#2a2a2a', '#4a4a4a', '#8a8a8a'];

export default function CodexDashboard({ profiles }: { profiles: Profile[] }) {
  const attributeStats = React.useMemo(() => {
    const stats: Record<string, number> = {};
    profiles.forEach((p) => {
      p.attributes.forEach((attr) => {
        stats[attr] = (stats[attr] || 0) + 1;
      });
    });
    return Object.entries(stats)
      .map(([name, value]) => ({ name: formatAttribute(name), value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);
  }, [profiles]);

  const countryStats = React.useMemo(() => {
    const stats: Record<string, number> = {};
    profiles.forEach((p) => {
      if (p.countryCode) {
        const country = getCountryByCode(p.countryCode);
        const name = country ? `${country.flag} ${country.name}` : p.countryCode;
        stats[name] = (stats[name] || 0) + 1;
      }
    });
    return Object.entries(stats)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);
  }, [profiles]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-12 p-8 bg-black/40 rounded-3xl border border-white/5 backdrop-blur-xl">
      <div className="space-y-6">
        <h3 className="text-xl font-black uppercase tracking-tighter italic">Top Attributs</h3>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={attributeStats}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {attributeStats.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ backgroundColor: '#141414', border: '1px solid #333', borderRadius: '8px' }}
                itemStyle={{ color: '#fff' }}
              />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="space-y-6">
        <h3 className="text-xl font-black uppercase tracking-tighter italic">Nations du Codex</h3>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={countryStats}>
              <XAxis dataKey="name" stroke="#666" fontSize={10} tickLine={false} axisLine={false} />
              <YAxis hide />
              <Tooltip 
                cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                contentStyle={{ backgroundColor: '#141414', border: '1px solid #333', borderRadius: '8px' }}
                itemStyle={{ color: '#fff' }}
              />
              <Bar dataKey="value" fill="#E50914" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
