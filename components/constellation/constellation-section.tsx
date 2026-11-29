// components/constellation/constellation-section.tsx — Integration star chart: categories occupy sectors around
// the workspace hub, connectors sit on two staggered orbits inside their sector (collision-free for any count),
// spokes carry signal pulses, and a factual permissions ledger states every read/write scope.
'use client';

import React, { useMemo, useState } from 'react';
import type { IntegrationsConfig } from '@/lib/config-schema';
import type { Messages } from '@/lib/config-loader';
import { wobblyLine } from '@/lib/annotations/paths';
import { useNotebook } from '../notebook-context';
import { SampleTag } from '../annotations/sample-tag';
import { InkHeading } from '../motion/ink-heading';
import { Reveal } from '../motion/reveal';
import { fill, useUi } from '../ui-messages-context';

export interface ConstellationSectionProps {
  config: IntegrationsConfig;
  messages: Messages['constellation'];
  sampleLabel: string;
}

type Item = IntegrationsConfig['items'][number];

function GeometricGlyph({ glyph, size = 18 }: { glyph: string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0 text-[var(--color-ink-blue)]"
    >
      {glyph.startsWith('envelope') || glyph.startsWith('tray') || glyph.startsWith('stamp') ? (
        <>
          <rect x="3" y="5" width="18" height="14" rx="1" />
          <path d="M3 7l9 6 9-6" />
        </>
      ) : glyph.startsWith('sheet') || glyph.startsWith('binder') || glyph.startsWith('ledger') ? (
        <>
          <rect x="4" y="3" width="16" height="18" rx="1" />
          <path d="M8 8h8M8 12h8M8 16h5" />
        </>
      ) : glyph.startsWith('signal') || glyph.startsWith('thread') || glyph.startsWith('relay') ? (
        <>
          <circle cx="8" cy="10" r="3" />
          <circle cx="16" cy="14" r="3" />
          <path d="M10.5 11.5l3 1" />
        </>
      ) : glyph.startsWith('funnel') || glyph.startsWith('contact') || glyph.startsWith('deal') ? (
        <polygon points="4 5 20 5 14 13 14 19 10 19 10 13 4 5" />
      ) : (
        <>
          <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z" />
          <path d="M12 12l8-4.5M12 12v9M12 12L4 7.5" />
        </>
      )}
    </svg>
  );
}

const VIEW_W = 900;
const VIEW_H = 500;
const CX = VIEW_W / 2;
const CY = VIEW_H / 2;
const RX = 330;
const RY = 178;

interface PlacedNode {
  item: Item;
  x: number;
  y: number;
  w: number;
  spoke: string;
  duration: string;
}

interface PlacedCategory {
  name: string;
  x: number;
  y: number;
  anchor: 'start' | 'middle' | 'end';
}

function layoutChart(config: IntegrationsConfig): { nodes: PlacedNode[]; categories: PlacedCategory[] } {
  const cats = config.categories;
  const sector = (Math.PI * 2) / cats.length;
  const nodes: PlacedNode[] = [];
  const categories: PlacedCategory[] = [];

  cats.forEach((cat, ci) => {
    const centre = -Math.PI / 2 + ci * sector;
    const members = config.items.filter((i) => i.category === cat);
    const spread = sector * 0.62;
    members.forEach((item, mi) => {
      const offset = members.length === 1 ? 0 : -spread / 2 + (spread * mi) / (members.length - 1);
      const angle = centre + offset;
      // Middle members sit on the inner orbit so neighbours never share a ring position.
      const inner = members.length > 2 && mi % 2 === 1;
      const r = inner ? 0.74 : 1;
      const x = CX + Math.cos(angle) * RX * r;
      const y = CY + Math.sin(angle) * RY * r;
      const w = Math.max(84, item.name.length * 7 + 34);
      nodes.push({
        item,
        x,
        y,
        w,
        spoke: wobblyLine({ x: CX, y: CY }, { x, y }, item.seed),
        duration: (2.4 + ((nodes.length * 7) % 9) * 0.22).toFixed(2),
      });
    });
    const lx = CX + Math.cos(centre) * (RX + 66);
    const ly = CY + Math.sin(centre) * (RY + 46);
    const cos = Math.cos(centre);
    categories.push({
      name: cat,
      x: lx,
      y: ly,
      anchor: Math.abs(cos) < 0.25 ? 'middle' : cos > 0 ? 'start' : 'end',
    });
  });

  return { nodes, categories };
}

export function ConstellationSection({ config, messages, sampleLabel }: ConstellationSectionProps) {
  const { motion } = useNotebook();
  const ui = useUi();
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [hoverCategory, setHoverCategory] = useState<string | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string>(config.items[0]?.id ?? '');
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [flowPaused, setFlowPaused] = useState(false);
  const [tableExpanded, setTableExpanded] = useState(true);

  const { nodes, categories } = useMemo(() => layoutChart(config), [config]);
  const focusCategory = hoverCategory ?? activeCategory;
  const filteredItems = activeCategory
    ? config.items.filter((i) => i.category === activeCategory)
    : config.items;
  const selectedItem = config.items.find((i) => i.id === selectedNodeId) ?? config.items[0];
  const animatePackets = motion === 'full' && !flowPaused;

  const selectCategory = (cat: string | null) => {
    setActiveCategory(cat);
    if (cat) {
      const first = config.items.find((i) => i.category === cat);
      if (first) setSelectedNodeId(first.id);
    }
  };

  const pillClass = (active: boolean) =>
    `px-2.5 py-1.5 rounded-[3px] border font-mono text-xs transition-colors ${
      active
        ? 'border-[var(--color-ink-blue)] bg-[var(--color-ink-blue)] text-[var(--color-card)] font-medium'
        : 'border-[var(--color-border-warm)] bg-[var(--color-card)] text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] hover:border-[var(--color-ink-blue)]'
    }`;

  return (
    <section
      id="integrations"
      aria-labelledby="constellation-heading"
      className="py-16 sm:py-24 border-t border-[var(--color-border-warm)] max-w-[var(--container-max)] mx-auto px-[var(--side-margin)]"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-3 space-y-4 lg:sticky lg:top-24">
          <InkHeading
            id="constellation-heading"
            seed={47}
            before={messages.headlineBefore}
            italic={messages.headlineItalic}
            after={messages.headlineAfter}
            className="text-[length:var(--text-h1-side)] leading-[var(--leading-h1)]"
          />
          <p className="font-sans text-sm text-[var(--color-ink-muted)] leading-relaxed">{messages.marginNote}</p>
          <SampleTag show={config.sample} label={sampleLabel} />

          <div role="group" aria-label={ui.constellation.categoriesLabel} className="flex flex-wrap gap-2 pt-1">
            <button type="button" onClick={() => selectCategory(null)} aria-pressed={activeCategory === null} className={pillClass(activeCategory === null)}>
              {fill(ui.constellation.all, { count: config.items.length })}
            </button>
            {config.categories.map((cat) => (
              <button
                key={cat}
                type="button"
                aria-pressed={activeCategory === cat}
                onClick={() => selectCategory(activeCategory === cat ? null : cat)}
                onMouseEnter={() => setHoverCategory(cat)}
                onMouseLeave={() => setHoverCategory(null)}
                className={pillClass(activeCategory === cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          {motion === 'full' && (
            <button
              type="button"
              onClick={() => setFlowPaused((p) => !p)}
              aria-pressed={flowPaused}
              className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[3px] border border-[var(--color-border-warm)] bg-[var(--color-card)] font-mono text-[11px] text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]"
            >
              <span aria-hidden="true">{flowPaused ? '▶' : '❚❚'}</span>
              {flowPaused ? ui.constellation.resumePulses : ui.constellation.pausePulses}
            </button>
          )}
        </div>

        <div className="lg:col-span-9 space-y-5 min-w-0">
          {/* Star chart (tablet & desktop) */}
          <Reveal className="hidden md:block p-5 rounded-[3px] border border-[var(--color-border-warm)] bg-[var(--color-card)] shadow-[var(--shadow-card)] fn-paper-grain">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1 font-mono text-xs text-[var(--color-ink-muted)]">
              <span>{ui.constellation.clickHint}</span>
              <span className="text-[var(--color-ink-blue)]">
                {ui.common.selected}: <strong>{selectedItem?.name}</strong> · {selectedItem?.category}
              </span>
            </div>

            <svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} className="w-full h-auto overflow-visible select-none" role="group" aria-label={ui.constellation.diagramLabel}>
              <ellipse cx={CX} cy={CY} rx={RX} ry={RY} fill="none" stroke="var(--color-border-warm)" strokeDasharray="4 6" />
              <ellipse cx={CX} cy={CY} rx={RX * 0.74} ry={RY * 0.74} fill="none" stroke="var(--color-border-warm)" strokeDasharray="2 5" />

              {/* Category labels at the rim of each sector */}
              {categories.map((c) => {
                const on = focusCategory === c.name;
                return (
                  <text
                    key={c.name}
                    x={c.x}
                    y={c.y}
                    textAnchor={c.anchor}
                    dominantBaseline="middle"
                    onClick={() => selectCategory(activeCategory === c.name ? null : c.name)}
                    onMouseEnter={() => setHoverCategory(c.name)}
                    onMouseLeave={() => setHoverCategory(null)}
                    className="cursor-pointer"
                    fill={on ? 'var(--color-ink-blue)' : 'var(--color-ink-muted)'}
                    fontFamily="var(--font-display)"
                    fontStyle="italic"
                    fontSize="17"
                    style={{ transition: 'fill 200ms ease' }}
                  >
                    {c.name}
                  </text>
                );
              })}

              {nodes.map(({ item, x, y, w, spoke, duration }) => {
                const inFocus = !focusCategory || focusCategory === item.category;
                const isSelected = selectedNodeId === item.id;
                const isHovered = hoveredNodeId === item.id;
                const strong = isSelected || isHovered;
                // Category focus pulls its nodes 6% toward the hub (CSS transform, spring-ish ease).
                const pull = focusCategory === item.category ? 0.06 : 0;
                const tx = (CX - x) * pull;
                const ty = (CY - y) * pull;
                return (
                  <g
                    key={item.id}
                    role="button"
                    tabIndex={0}
                    aria-label={`${item.name} (${item.category}). ${messages.colReads}: ${item.reads}`}
                    aria-pressed={isSelected}
                    onClick={() => setSelectedNodeId(item.id)}
                    onMouseEnter={() => setHoveredNodeId(item.id)}
                    onMouseLeave={() => setHoveredNodeId(null)}
                    onFocus={() => setHoveredNodeId(item.id)}
                    onBlur={() => setHoveredNodeId(null)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedNodeId(item.id);
                      }
                    }}
                    className="fn-star cursor-pointer outline-none"
                    style={{
                      opacity: inFocus || isSelected ? 1 : 0.28,
                      transform: `translate(${tx}px, ${ty}px)`,
                      transition: 'opacity 240ms ease, transform 420ms var(--ease-settle)',
                    }}
                  >
                    <path
                      d={spoke}
                      stroke={isSelected ? 'var(--color-green-pen)' : 'var(--color-ink-blue)'}
                      strokeWidth={strong ? 2 : 1.1}
                      strokeOpacity={strong ? 0.95 : 0.4}
                      fill="none"
                    />
                    {animatePackets && inFocus && (
                      <circle r={isSelected ? 3.8 : 2.4} fill={isSelected ? 'var(--color-green-pen)' : 'var(--color-ink-blue)'}>
                        <animateMotion dur={`${duration}s`} repeatCount="indefinite" path={spoke} keyPoints="1;0" keyTimes="0;1" calcMode="linear" />
                      </circle>
                    )}
                    <g transform={`translate(${x - w / 2}, ${y - 15})`}>
                      <rect className="fn-star-ring" x={-4} y={-4} width={w + 8} height={38} rx={4} fill="none" stroke="var(--color-ink-blue)" strokeWidth={1.4} strokeDasharray="3 2" opacity={isSelected ? 1 : 0} />
                      <rect
                        width={w}
                        height={30}
                        rx={2}
                        fill={isSelected ? 'var(--color-card-elevated)' : 'var(--color-page)'}
                        stroke={strong ? 'var(--color-ink-blue)' : 'var(--color-border-warm)'}
                        strokeWidth={strong ? 1.8 : 1.1}
                      />
                      <circle cx={13} cy={15} r={3.2} fill={isSelected ? 'var(--color-green-pen)' : 'var(--color-ink-blue)'} />
                      <text x={24} y={19.5} fill="var(--color-ink)" fontSize="11.5" fontWeight={isSelected ? 600 : 400} fontFamily="var(--font-mono)">
                        {item.name}
                      </text>
                    </g>
                  </g>
                );
              })}

              {/* Hub */}
              <g className="pointer-events-none" transform={`translate(${CX - 80}, ${CY - 26})`}>
                <rect x={-6} y={-6} width={172} height={64} rx={6} fill="none" stroke="var(--color-ink-blue)" strokeOpacity={0.25} strokeWidth={1.4} />
                <rect width={160} height={52} rx={3} fill="var(--color-card-elevated)" stroke="var(--color-ink-blue)" strokeWidth={2.2} />
                <text x={80} y={31} textAnchor="middle" fill="var(--color-ink)" fontSize="13" fontWeight="700" fontFamily="var(--font-mono)">
                  {messages.centerLabel}
                </text>
              </g>
            </svg>

            {selectedItem && (
              <div aria-live="polite" className="mt-3 p-4 rounded-[3px] border-2 border-[var(--color-ink-blue)] bg-[var(--color-page)] space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <GeometricGlyph glyph={selectedItem.glyph} />
                  <span className="font-serif font-semibold text-lg text-[var(--color-ink)]">{selectedItem.name}</span>
                  <span className="px-2 py-0.5 rounded-[2px] bg-[var(--color-ink-blue-soft)] text-[var(--color-ink-blue)] font-mono text-xs">{selectedItem.category}</span>
                  <SampleTag show={selectedItem.sample} label={sampleLabel} />
                </div>
                <dl className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                  {[
                    [messages.colReads, selectedItem.reads],
                    [messages.colWrites, selectedItem.writes],
                    [messages.colNeeds, selectedItem.needs],
                  ].map(([k, v]) => (
                    <div key={k}>
                      <dt className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-ink-muted)]">{k}</dt>
                      <dd className="mt-0.5 text-[var(--color-ink)] leading-snug">{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </Reveal>

          {/* Permissions ledger */}
          <Reveal className="p-4 sm:p-6 rounded-[3px] border border-[var(--color-border-warm)] bg-[var(--color-card)]">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-1 border-b border-[var(--color-border-warm)]">
              <div className="flex items-center gap-2">
                <h3 className="font-mono text-xs uppercase tracking-wider text-[var(--color-ink-muted)]">
                  {fill(ui.constellation.ledgerHeading, { count: filteredItems.length })}
                </h3>
                <SampleTag show={config.sample} label={sampleLabel} />
              </div>
              <button
                type="button"
                onClick={() => setTableExpanded((v) => !v)}
                aria-expanded={tableExpanded}
                className="hidden md:inline-flex font-mono text-xs text-[var(--color-ink-blue)] underline underline-offset-4"
              >
                {tableExpanded ? messages.toggleTableHide : messages.toggleTableShow}
              </button>
            </div>
            <p className="pt-2 pb-1 font-mono text-[11px] text-[var(--color-green-pen)]">✓ {ui.constellation.honestNote}</p>

            {/* Mobile: readable cards instead of a clipped table */}
            <ul className="md:hidden divide-y divide-[var(--color-border-warm)]">
              {filteredItems.map((item) => (
                <li key={item.id} className="py-3.5 space-y-2">
                  <div className="flex items-center gap-2">
                    <GeometricGlyph glyph={item.glyph} />
                    <span className="font-medium text-[var(--color-ink)]">{item.name}</span>
                    <span className="font-mono text-[11px] text-[var(--color-ink-blue)]">{item.category}</span>
                    <SampleTag show={item.sample} label={sampleLabel} className="ms-auto" />
                  </div>
                  <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
                    <dt className="font-mono text-[11px] uppercase text-[var(--color-ink-muted)] pt-0.5">{messages.colReads}</dt>
                    <dd className="text-[var(--color-ink)]">{item.reads}</dd>
                    <dt className="font-mono text-[11px] uppercase text-[var(--color-ink-muted)] pt-0.5">{messages.colWrites}</dt>
                    <dd className="text-[var(--color-ink)]">{item.writes}</dd>
                    <dt className="font-mono text-[11px] uppercase text-[var(--color-ink-muted)] pt-0.5">{messages.colNeeds}</dt>
                    <dd className="text-[var(--color-ink-muted)]">{item.needs}</dd>
                  </dl>
                </li>
              ))}
            </ul>

            {tableExpanded && (
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-start border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-[var(--color-border-warm)] font-mono text-[11px] uppercase text-[var(--color-ink-muted)]">
                      <th scope="col" className="py-2 pe-3 text-start font-medium">{messages.colIntegration}</th>
                      <th scope="col" className="py-2 px-3 text-start font-medium">{messages.colCategory}</th>
                      <th scope="col" className="py-2 px-3 text-start font-medium">{messages.colReads}</th>
                      <th scope="col" className="py-2 px-3 text-start font-medium">{messages.colWrites}</th>
                      <th scope="col" className="py-2 ps-3 text-start font-medium">{messages.colNeeds}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--color-border-warm)]">
                    {filteredItems.map((item) => {
                      const isRowSelected = item.id === selectedNodeId;
                      return (
                        <tr
                          key={item.id}
                          onClick={() => setSelectedNodeId(item.id)}
                          className={`cursor-pointer transition-colors ${
                            isRowSelected ? 'bg-[var(--color-ink-blue-soft)]' : 'hover:bg-[color-mix(in_srgb,var(--color-page)_70%,transparent)]'
                          }`}
                        >
                          <th scope="row" className="py-2.5 pe-3 text-start font-medium text-[var(--color-ink)] whitespace-nowrap">
                            <span className="inline-flex items-center gap-2">
                              <GeometricGlyph glyph={item.glyph} />
                              <button type="button" onClick={() => setSelectedNodeId(item.id)} aria-pressed={isRowSelected} className="font-medium hover:underline underline-offset-4">
                                {item.name}
                              </button>
                            </span>
                          </th>
                          <td className="py-2.5 px-3 font-mono text-xs text-[var(--color-ink-blue)]">{item.category}</td>
                          <td className="py-2.5 px-3 text-[var(--color-ink)]">{item.reads}</td>
                          <td className="py-2.5 px-3 text-[var(--color-ink)]">{item.writes}</td>
                          <td className="py-2.5 ps-3 text-[var(--color-ink-muted)]">{item.needs}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
