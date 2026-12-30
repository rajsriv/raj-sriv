import { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  ArrowUpRight,
  Eye,
  GitCommitHorizontal,
  GitFork,
  FolderGit2,
  Star,
  Diff,
} from 'lucide-react';
import {
  MOST_USED_LANGUAGES,
  type ProfileData,
  type RepoSummary,
} from '../data/githubData';
import { ScrollReveal } from './ScrollReveal';
import { AbstractFooter } from './AbstractFooter';

interface ActivityFooterProps {
  profile: ProfileData;
  repos: RepoSummary[];
}

type SortKey = 'stars' | 'updatedAt' | 'name';

export function ActivityFooter({ profile, repos }: ActivityFooterProps) {
  const [sortKey, setSortKey] = useState<SortKey>('stars');
  const [sortAsc, setSortAsc] = useState(false);

  const sortedRepos = useMemo(() => {
    const copy = [...repos];
    copy.sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'stars') cmp = a.stars - b.stars;
      else if (sortKey === 'updatedAt') cmp = a.updatedAt.localeCompare(b.updatedAt);
      else cmp = a.name.localeCompare(b.name);
      return sortAsc ? cmp : -cmp;
    });
    return copy.slice(0, 8);
  }, [repos, sortKey, sortAsc]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) setSortAsc((prev) => !prev);
    else {
      setSortKey(key);
      setSortAsc(key === 'name');
    }
  };

  const statRows = [
    {
      label: 'Stars',
      value: profile.totalStars.toLocaleString(),
      icon: Star,
    },
    {
      label: 'Forks',
      value: profile.totalForks.toLocaleString(),
      icon: GitFork,
    },
    {
      label: 'All-time contributions',
      value: profile.allTimeContributions.toLocaleString(),
      icon: GitCommitHorizontal,
    },
    {
      label: 'Lines of code changed',
      value: profile.linesChanged.toLocaleString(),
      icon: Diff,
    },
    {
      label: 'Repository views (past two weeks)',
      value: profile.repoViewsTwoWeeks.toLocaleString(),
      icon: Eye,
    },
    {
      label: 'Repositories with contributions',
      value: profile.reposContributed.toLocaleString(),
      icon: FolderGit2,
    },
  ];

  return (
    <>
      {/* GitHub Languages, Statistics & Repository Index */}
      <section
        id="activity"
        className="relative pt-14 pb-16 md:pt-16 md:pb-20 border-t border-slate-900/[0.08] overflow-hidden bg-[#F7F8FA]"
      >
        <div className="relative mx-auto max-w-[1200px] px-6 md:px-10">
          <ScrollReveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <p className="text-[13px] text-[#5B6478] tracking-[0.02em] mb-4">
                Open-Source Activity
              </p>
              <h2
                className="font-display font-semibold tracking-[-0.03em] leading-[1.08] text-[#0E1117]"
                style={{ fontSize: 'clamp(1.85rem, 3vw, 2.5rem)', textWrap: 'balance' }}
              >
                <span className="text-silver-gradient">Languages & GitHub statistics</span>
              </h2>
            </div>

            <a
              href={profile.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[14px] text-[#2A3140] hover:text-[#0E1117] transition-colors whitespace-nowrap self-start md:self-auto"
            >
              <span className="border-b border-slate-900/20 pb-0.5">
                github.com/{profile.login}
              </span>
              <ArrowUpRight className="w-4 h-4 text-[#5B6478]" />
            </a>
          </ScrollReveal>

          {/* Two-Column Languages & Statistics Cards */}
          <ScrollReveal delayMs={60} className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-16">
            {/* Most Used Languages */}
            <div className="rounded-xl border border-slate-900/[0.09] bg-white/95 shadow-[0_12px_32px_-24px_rgba(15,23,42,0.16)] p-7 md:p-8 flex flex-col justify-between">
              <div>
                <h3 className="font-display text-[19px] font-medium tracking-[-0.015em] text-[#0E1117]">
                  Most Used Languages
                </h3>

                {/* Proportional Multi-Segment Bar */}
                <div
                  className="mt-5 h-2.5 w-full rounded-full bg-slate-900/[0.06] overflow-hidden flex gap-[2px]"
                  role="img"
                  aria-label="Most used programming languages distribution"
                >
                  {MOST_USED_LANGUAGES.map((lang) => (
                    <div
                      key={lang.name}
                      title={`${lang.name}: ${lang.percentage.toFixed(2)}%`}
                      style={{
                        width: `${Math.max(0.45, lang.percentage)}%`,
                        backgroundColor: lang.color,
                      }}
                      className="h-full first:rounded-l-full last:rounded-r-full"
                    />
                  ))}
                </div>
              </div>

              {/* Clean 2-3 column legend */}
              <div className="mt-7 grid grid-cols-2 sm:grid-cols-3 gap-x-5 gap-y-3 text-[13px]">
                {MOST_USED_LANGUAGES.map((lang) => (
                  <div
                    key={lang.name}
                    className="flex items-center justify-between sm:justify-start gap-2 min-w-0"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        aria-hidden="true"
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: lang.color }}
                      />
                      <span className="text-[#1E2430] truncate">{lang.name}</span>
                    </div>
                    <span className="font-mono text-[11.5px] text-[#5B6478] tabular-nums shrink-0">
                      {lang.percentage.toFixed(2)}%
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* GitHub Statistics */}
            <div className="rounded-xl border border-slate-900/[0.09] bg-white/95 shadow-[0_12px_32px_-24px_rgba(15,23,42,0.16)] p-7 md:p-8 flex flex-col">
              <h3 className="font-display text-[19px] font-medium tracking-[-0.015em] text-[#0E1117] mb-4">
                {profile.name}’s GitHub Statistics
              </h3>

              <div className="divide-y divide-slate-900/[0.08] flex-1 flex flex-col justify-center">
                {statRows.map(({ label, value, icon: Icon }) => (
                  <div
                    key={label}
                    className="py-2.5 flex items-center justify-between gap-4 text-[14px]"
                  >
                    <span className="inline-flex items-center gap-2.5 text-[#4A5264] min-w-0">
                      <Icon className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
                      <span className="truncate">{label}</span>
                    </span>
                    <span className="font-mono text-[13.5px] text-[#0E1117] tabular-nums shrink-0">
                      {value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </ScrollReveal>

          {/* Clean Hairline Repository Table */}
          <ScrollReveal delayMs={120} className="overflow-x-auto">
            <div className="flex items-baseline justify-between mb-4">
              <h3 className="font-display text-[18px] font-medium text-[#0E1117]">
                Repository index
              </h3>
              <p className="text-[12.5px] text-[#5B6478]">Sorted by {sortKey === 'updatedAt' ? 'latest update' : sortKey}</p>
            </div>
            <table className="w-full text-left border-collapse min-w-[640px]">
              <thead>
                <tr className="border-b border-slate-900/[0.12] text-[12.5px] font-medium text-[#5B6478]">
                  <th className="py-3.5 pr-6 font-medium">
                    <button
                      type="button"
                      onClick={() => handleSort('name')}
                      className="inline-flex items-center gap-1.5 hover:text-[#0E1117] transition-colors"
                    >
                      Repository
                      <ArrowUpDown className="w-3 h-3 opacity-60" />
                    </button>
                  </th>
                  <th className="py-3.5 px-4 font-medium">Language</th>
                  <th className="py-3.5 px-4 font-medium text-right">
                    <button
                      type="button"
                      onClick={() => handleSort('stars')}
                      className="inline-flex items-center gap-1.5 hover:text-[#0E1117] transition-colors"
                    >
                      Stars
                      <ArrowUpDown className="w-3 h-3 opacity-60" />
                    </button>
                  </th>
                  <th className="py-3.5 pl-4 font-medium text-right">
                    <button
                      type="button"
                      onClick={() => handleSort('updatedAt')}
                      className="inline-flex items-center gap-1.5 hover:text-[#0E1117] transition-colors"
                    >
                      Updated
                      <ArrowUpDown className="w-3 h-3 opacity-60" />
                    </button>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900/[0.08] text-[14px]">
                {sortedRepos.map((repo) => (
                  <tr
                    key={repo.name}
                    className="group hover:bg-slate-900/[0.025] transition-colors"
                  >
                    <td className="py-4 pr-6">
                      <a
                        href={repo.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 font-medium text-[#0E1117] group-hover:text-[#2563EB] transition-colors"
                      >
                        <span>{repo.name}</span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-[#646E82] group-hover:text-[#2563EB] transition-colors" />
                      </a>
                      {repo.description && (
                        <p className="mt-0.5 text-[13px] text-[#5B6478] line-clamp-1 max-w-[54ch]">
                          {repo.description}
                        </p>
                      )}
                    </td>
                    <td className="py-4 px-4 text-[#4A5264] whitespace-nowrap">
                      {repo.language}
                    </td>
                    <td className="py-4 px-4 text-right font-mono text-[13px] text-[#1E2430] tabular-nums whitespace-nowrap">
                      {repo.stars}
                    </td>
                    <td className="py-4 pl-4 text-right font-mono text-[12.5px] text-[#5B6478] tabular-nums whitespace-nowrap">
                      {repo.updatedAt || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </ScrollReveal>
        </div>
      </section>

      {/* Abstract Poster Footer with Draggable Stickers */}
      <AbstractFooter profile={profile} />
    </>
  );
}
