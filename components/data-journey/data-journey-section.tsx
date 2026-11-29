// components/data-journey/data-journey-section.tsx — 5-node SVG Data Journey pipeline with region selector, side inspector, interactive export/deletion preview drawer, "Fill me in" tags, and subprocessors (Part 3.6 & 4.7)
'use client';

import React, { useState } from 'react';
import type { DataJourneyConfig } from '@/lib/config-schema';
import type { Messages } from '@/lib/config-loader';
import { useNotebook } from '../notebook-context';
import { SampleTag } from '../annotations/sample-tag';
import { InkHeading } from '../motion/ink-heading';
import { Reveal } from '../motion/reveal';
import { fill, useUi } from '../ui-messages-context';

export interface DataJourneySectionProps {
  config: DataJourneyConfig;
  messages: Messages['dataJourney'];
  sampleLabel: string;
  requestDeletionUrl: string;
  exportDataUrl: string;
}

export function DataJourneySection({
  config,
  messages,
  sampleLabel,
  requestDeletionUrl,
  exportDataUrl,
}: DataJourneySectionProps) {
  const { motion } = useNotebook();
  const ui = useUi();
  const [selectedRegionId, setSelectedRegionId] = useState<string>(
    config.regions[0]?.id ?? 'eu-frankfurt'
  );
  const [selectedNodeId, setSelectedNodeId] = useState<string>(
    config.nodes[0]?.id ?? 'your-data'
  );
  const [dotPaused, setDotPaused] = useState<boolean>(false);
  const [activeActionDrawer, setActiveActionDrawer] = useState<
    'none' | 'delete' | 'export'
  >('none');

  const activeRegion =
    config.regions.find((r) => r.id === selectedRegionId) ?? config.regions[0];
  const activeNode =
    config.nodes.find((n) => n.id === selectedNodeId) ?? config.nodes[0];

  const formatNodeStatement = (template: string): string => {
    return template
      .replace(/\{location\}/g, activeRegion.location)
      .replace(/\{retentionDays\}/g, String(activeRegion.retentionDays));
  };

  const animateDot = motion === 'full' && !dotPaused;

  return (
    <section
      id="data"
      aria-labelledby="data-journey-heading"
      className="py-16 sm:py-24 border-t border-[var(--color-border-warm)] max-w-[var(--container-max)] mx-auto px-[var(--side-margin)]"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Margin column */}
        <div className="lg:col-span-3 space-y-4">
          <InkHeading
            id="data-journey-heading"
            seed={61}
            before={messages.headlineBefore}
            italic={messages.headlineItalic}
            after={messages.headlineAfter}
            className="text-[length:var(--text-h1-side)] leading-[var(--leading-h1)]"
          />

          <p className="font-sans text-sm text-[var(--color-ink-muted)] leading-relaxed">
            {messages.subline}
          </p>

          {/* Candid founder warning note in margin (Part 4.7) */}
          <div className="p-3 rounded-[2px] border-s-2 border-[var(--color-red-pencil)] bg-[var(--color-red-pencil-soft)] font-mono text-xs text-[var(--color-ink)] leading-relaxed">
            <p>“{messages.marginWarning}”</p>
            <div className="mt-1.5">
              <SampleTag show={config.sample} label={sampleLabel} />
            </div>
          </div>

          <div className="flex flex-col gap-2 pt-2">
            <button
              type="button"
              onClick={() =>
                setActiveActionDrawer(
                  activeActionDrawer === 'delete' ? 'none' : 'delete'
                )
              }
              aria-expanded={activeActionDrawer === 'delete'}
              className="text-start font-mono text-xs text-[var(--color-ink-blue)] underline hover:opacity-80 cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--color-ink-blue)]"
            >
              {messages.requestDeletion} →
            </button>
            <button
              type="button"
              onClick={() =>
                setActiveActionDrawer(
                  activeActionDrawer === 'export' ? 'none' : 'export'
                )
              }
              aria-expanded={activeActionDrawer === 'export'}
              className="text-start font-mono text-xs text-[var(--color-ink-blue)] underline hover:opacity-80 cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--color-ink-blue)]"
            >
              {messages.exportMyData} →
            </button>
          </div>

          {activeActionDrawer !== 'none' && (
            <div className="fn-pop-in p-3.5 rounded-[3px] border border-[var(--color-ink-blue)] bg-[var(--color-card)] space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <strong className="font-mono text-xs uppercase tracking-wider text-[var(--color-ink-blue)]">
                  {activeActionDrawer === 'delete' ? ui.dataJourney.deletionHeading : ui.dataJourney.exportHeading}
                </strong>
                <button
                  type="button"
                  onClick={() => setActiveActionDrawer('none')}
                  aria-label={ui.common.close}
                  className="grid place-items-center w-6 h-6 rounded-[2px] text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] hover:bg-[var(--color-page)]"
                >
                  <span aria-hidden="true">✕</span>
                </button>
              </div>
              <p className="text-sm text-[var(--color-ink)] leading-relaxed">
                {fill(activeActionDrawer === 'delete' ? ui.dataJourney.deletionBody : ui.dataJourney.exportBody, {
                  region: activeRegion.label,
                })}
              </p>
              <a
                href={activeActionDrawer === 'delete' ? requestDeletionUrl : exportDataUrl}
                className="fn-press inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[2px] bg-[var(--color-ink-blue)] text-[var(--color-card)] font-mono text-xs font-medium"
              >
                {ui.dataJourney.sendRequest}
                <span aria-hidden="true" className="rtl:-scale-x-100">→</span>
              </a>
            </div>
          )}
        </div>

        {/* 9-column diagram + inspector + subprocessors */}
        <div className="lg:col-span-9 space-y-6 min-w-0">
          {/* Top toolbar: Region selector & Pause flow button */}
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-[2px] border border-[var(--color-border-warm)] bg-[var(--color-card)]">
            {config.regions.length > 1 && (
              <div className="flex flex-wrap items-center gap-2">
                <label
                  htmlFor="data-region-select"
                  className="font-mono text-xs text-[var(--color-ink-muted)]"
                >
                  {messages.regionLabel}
                </label>
                <select
                  id="data-region-select"
                  value={selectedRegionId}
                  onChange={(e) => setSelectedRegionId(e.target.value)}
                  className="px-2.5 py-1 rounded-[2px] border border-[var(--color-border-warm)] bg-[var(--color-page)] font-mono text-xs text-[var(--color-ink)] cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--color-ink-blue)]"
                >
                  {config.regions.map((reg) => (
                    <option key={reg.id} value={reg.id}>
                      {reg.label} — {reg.retentionDays}d
                    </option>
                  ))}
                </select>
              </div>
            )}

            {motion === 'full' && (
              <button
                type="button"
                onClick={() => setDotPaused((p) => !p)}
                className="px-2.5 py-1 rounded-[2px] border border-[var(--color-border-warm)] bg-[var(--color-page)] font-mono text-xs text-[var(--color-ink)] hover:border-[var(--color-ink-blue)] cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--color-ink-blue)]"
              >
                <span aria-hidden="true" className="me-1.5">{dotPaused ? '▶' : '❚❚'}</span>
                {dotPaused ? messages.resumeFlow : messages.pauseFlow}
              </button>
            )}
          </div>

          {/* 5-node SVG schematic + interactive node buttons */}
          <Reveal className="p-4 sm:p-6 rounded-[3px] border border-[var(--color-border-warm)] bg-[var(--color-card)] shadow-[var(--shadow-card)] fn-paper-grain">
            {/* Pipeline track aligned to the stage grid; the packet travels start → end (flips in RTL) */}
            <div
              aria-hidden="true"
              className="hidden md:grid relative mb-5 h-6"
              style={{ gridTemplateColumns: `repeat(${config.nodes.length}, minmax(0, 1fr))` }}
            >
              <div
                className="absolute top-1/2 h-0 border-t-2 border-dashed border-[var(--color-border-warm)]"
                style={{ insetInline: `${50 / config.nodes.length}%` }}
              />
              <div
                className="absolute top-1/2 h-0"
                style={{ insetInline: `${50 / config.nodes.length}%` }}
              >
                <span
                  className="fn-packet absolute -top-[5px] -ms-[5px] w-2.5 h-2.5 rounded-full bg-[var(--color-ink-blue)] shadow-[0_0_0_4px_var(--color-ink-blue-soft)]"
                  data-paused={!animateDot || undefined}
                />
              </div>
              {config.nodes.map((node, idx) => {
                const isDotSelected = node.id === selectedNodeId;
                return (
                  <div key={node.id} className="relative flex items-center justify-center">
                    <span
                      className={`grid place-items-center rounded-full border-2 border-[var(--color-ink-blue)] font-mono text-[10px] font-semibold transition-all duration-200 ${
                        isDotSelected
                          ? 'w-6 h-6 bg-[var(--color-ink-blue)] text-[var(--color-card)]'
                          : 'w-5 h-5 bg-[var(--color-card)] text-[var(--color-ink-blue)]'
                      }`}
                    >
                      {idx + 1}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* 5 Node Cards */}
            <div
              className="grid grid-cols-1 gap-3 md:[grid-template-columns:var(--fn-cols)]"
              style={{ ['--fn-cols' as string]: `repeat(${config.nodes.length}, minmax(0, 1fr))` }}
            >
              {config.nodes.map((node) => {
                const isSelected = node.id === selectedNodeId;
                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => setSelectedNodeId(node.id)}
                    aria-pressed={isSelected}
                    className={`fn-press text-start p-3 rounded-[3px] border cursor-pointer transition-all flex flex-col justify-between ${
                      isSelected
                        ? 'border-2 border-[var(--color-ink-blue)] bg-[var(--color-card-elevated)] -translate-y-0.5 shadow-2xs'
                        : 'border-[var(--color-border-warm)] bg-[var(--color-page)]/60 hover:bg-[var(--color-page)] hover:border-[var(--color-ink-blue)]/50'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1 mb-1.5">
                        <span className="font-serif font-semibold text-sm text-[var(--color-ink)]">
                          {node.title}
                        </span>
                      </div>
                      <p className="font-sans text-xs text-[var(--color-ink)] leading-relaxed">
                        {formatNodeStatement(node.statementTemplate)}
                      </p>
                    </div>

                    {/* Red-pencil "Fill me in" placeholder tag when node.placeholder is true (Part 3.6) */}
                    {node.placeholder && (
                      <div className="mt-2.5 pt-2 border-t border-dashed border-[color-mix(in_srgb,var(--color-red-pencil)_40%,transparent)] flex flex-wrap items-center justify-between gap-1.5">
                        <span
                          data-testid={`placeholder-tag-${node.id}`}
                          className="inline-flex items-center gap-1 whitespace-nowrap px-1.5 py-0.5 rounded-[2px] bg-[var(--color-red-pencil-soft)] border border-[var(--color-red-pencil)] font-mono text-[10px] uppercase text-[var(--color-red-pencil)] font-semibold"
                        >
                          <span aria-hidden="true">✎</span>
                          {messages.fillMeInTag}
                        </span>
                        <SampleTag show={node.sample} label={sampleLabel} />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Side / Lower Details Inspector Panel for the active node */}
            {activeNode && (
              <div
                aria-live="polite"
                className="mt-5 p-4 rounded-[2px] border border-[var(--color-ink-blue)] bg-[var(--color-page)] grid grid-cols-1 md:grid-cols-12 gap-4 items-start"
              >
                <div className="md:col-span-8 space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs uppercase tracking-wider text-[var(--color-ink-blue)] font-semibold">
                      {messages.inspectorHeading}: {activeNode.title}
                    </span>
                    <span className="font-mono text-[11px] text-[var(--color-ink-muted)]">
                      {fill(ui.dataJourney.stageLabel, {
                        n: config.nodes.findIndex((n) => n.id === activeNode.id) + 1,
                        total: config.nodes.length,
                      })}
                    </span>
                    {activeNode.placeholder && (
                      <span className="font-mono text-[11px] text-[var(--color-red-pencil)]">
                        [{messages.fillMeInTag}]
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-[var(--color-ink)] leading-relaxed">
                    {formatNodeStatement(activeNode.statementTemplate)}
                  </p>
                  <p className="text-xs text-[var(--color-ink-muted)] leading-relaxed">
                    {activeNode.detail}
                  </p>
                </div>

                <div className="md:col-span-4 border-t md:border-t-0 md:border-s border-[var(--color-border-warm)] pt-3 md:pt-0 md:ps-4 font-mono text-xs space-y-1">
                  <div className="text-[11px] uppercase text-[var(--color-ink-muted)]">
                    {ui.dataJourney.activeParameters}
                  </div>
                  <div>
                    {ui.dataJourney.regionLabel}:{' '}
                    <strong className="text-[var(--color-ink)]">
                      {activeRegion.label}
                    </strong>
                  </div>
                  <div>
                    {ui.dataJourney.retentionLabel}:{' '}
                    <strong className="text-[var(--color-ink)]">
                      {fill(ui.dataJourney.retentionDays, { days: activeRegion.retentionDays })}
                    </strong>
                  </div>
                  {activeNode.subprocessors.length > 0 && (
                    <div>
                      {ui.dataJourney.subprocessorsLabel}: {activeNode.subprocessors.join(', ')}
                    </div>
                  )}
                </div>
              </div>
            )}
          </Reveal>

          {/* Subprocessors Table */}
          <div className="p-4 sm:p-5 rounded-[2px] border border-[var(--color-border-warm)] bg-[var(--color-card)]">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h3 className="font-mono text-xs uppercase tracking-wider text-[var(--color-ink-muted)]">
                {messages.subprocessorsHeading}
              </h3>
              <SampleTag show={config.sample} label={sampleLabel} />
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-start border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-[var(--color-border-warm)] font-mono text-[11px] uppercase text-[var(--color-ink-muted)]">
                    <th scope="col" className="py-2 pe-4 text-start">
                      {messages.colSubprocessor}
                    </th>
                    <th scope="col" className="py-2 px-4 text-start">
                      {messages.colPurpose}
                    </th>
                    <th scope="col" className="py-2 ps-4 text-start">
                      {messages.colRegion}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border-warm)]">
                  {config.subprocessors.map((sub) => (
                    <tr key={sub.name}>
                      <td className="py-2.5 pe-4 font-medium text-[var(--color-ink)]">
                        {sub.name}{' '}
                        <SampleTag show={sub.sample} label={sampleLabel} />
                      </td>
                      <td className="py-2.5 px-4 text-[var(--color-ink-muted)]">
                        {sub.purpose}
                      </td>
                      <td className="py-2.5 ps-4 font-mono text-xs text-[var(--color-ink-muted)]">
                        {sub.region}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
