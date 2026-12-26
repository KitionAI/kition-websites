import type { ReactNode } from 'react'

// How an agent reaches the kits, inside Kition Desktop and through the command line: the diagrams of
// the article /blog/kition-desktop-and-command-line. They are boxes on a CSS grid, not an SVG, so the
// text keeps its size on a phone. DocFigure gives each its text alternative.

function Box({ title, sub, accent, mono, className = '' }: { title: string; sub?: string; accent?: boolean; mono?: boolean; className?: string }) {
  return (
    <div
      className={`flex min-w-0 flex-col items-center justify-center rounded-xl border px-2 py-3 text-center sm:px-4 ${
        accent ? 'border-primary/50 bg-primary/15' : 'border-white/15 bg-white/[0.04]'
      } ${className}`}
    >
      <span className={`break-words text-white/90 ${mono ? 'font-mono text-[12px] sm:text-[13px]' : 'text-[13px] font-medium sm:text-[15px]'}`}>{title}</span>
      {sub && <span className="mt-1 text-[12px] leading-snug text-white/60 sm:text-[13px]">{sub}</span>}
    </div>
  )
}

/** A program's outline with its name, around what runs in it. */
function Frame({ name, className = '', children }: { name: string; className?: string; children: ReactNode }) {
  return (
    <div className={`flex min-w-0 flex-col rounded-2xl border border-dashed border-white/25 p-2.5 sm:p-4 ${className}`}>
      <span className="mb-2.5 text-center text-[12px] font-semibold text-white/75 sm:text-[13px]">{name}</span>
      {children}
    </div>
  )
}

/** An arrow under the middle of its box, its label to the right of it. */
function Down({ label }: { label?: string }) {
  return (
    <div className="relative flex justify-center py-1">
      <svg viewBox="0 0 12 32" className="h-8 w-3 shrink-0 stroke-white/45" fill="none" strokeWidth={1.5} aria-hidden="true">
        <path d="M6 1 V30 M1.5 25 L6 30.5 L10.5 25" />
      </svg>
      {label && <span className="absolute inset-y-0 left-1/2 right-0 ml-3 flex items-center text-[12px] leading-tight text-white/60">{label}</span>}
    </div>
  )
}

function Left({ label }: { label: string }) {
  return (
    <div className="flex w-14 flex-col items-center justify-center gap-1 sm:w-24">
      <span className="px-1 text-center text-[12px] leading-tight text-white/60">{label}</span>
      <svg viewBox="0 0 48 12" className="h-3 w-12 stroke-white/45" fill="none" strokeWidth={1.5} aria-hidden="true">
        <path d="M47 6 H2 M7 1.5 L1.5 6 L7 10.5" />
      </svg>
    </div>
  )
}

/** One kit, built with an editor's window for people and without one for programs. */
export function KitTwoForms() {
  return (
    <div className="grid grid-cols-2 gap-x-3 sm:gap-x-6">
      <Box title="One kit, such as Slide" sub="same engine, same commands, same files" accent className="col-span-2" />
      <Down label="with a window" />
      <Down label="without a window" />
      <Box title="Kition Desktop" sub="for you and your agent together" />
      <Box title="kition command line" sub="for an agent working on its own" />
    </div>
  )
}

/** The two ways side by side, down to the same files. */
export function AgentTwoWays() {
  return (
    <div className="grid grid-cols-2 gap-x-3 sm:gap-x-6">
      <Frame name="Kition Desktop">
        <Box title="Your agent" sub="in AI Chat" />
        <Down label="kits’ tools" />
        <Box title="Kit" sub="in a window you see" accent className="flex-1" />
      </Frame>
      <div className="flex min-w-0 flex-col">
        <Box title="Your agent" sub="terminal or code editor" />
        <Down label="MCP" />
        <Frame name="kition command line" className="flex-1">
          <Box title="Kit" sub="without a window" accent className="flex-1" />
        </Frame>
      </div>
      <Down />
      <Down />
      <Box title="Your files" sub="in a folder on your computer" className="col-span-2" />
    </div>
  )
}

/** The agent in AI Chat works in the editor the person is looking at. */
export function AgentInDesktop() {
  return (
    <div>
      <Box title="You" />
      <div className="grid grid-cols-2 gap-x-14 sm:gap-x-24">
        <Down label="edit and watch" />
        <Down label="ask" />
      </div>
      <Frame name="Kition Desktop">
        <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
          <Box title="Kit editor" sub="your open file" accent />
          <Left label="kits’ tools" />
          <Box title="AI Chat" sub="runs your agent" />
        </div>
      </Frame>
      <div className="grid grid-cols-2 gap-x-14 sm:gap-x-24">
        <Down label="save" />
        <Down label="its own sign-in" />
        <Box title="Your file" sub="on your computer" />
        <Box title="The agent’s model" sub="on your account" />
      </div>
    </div>
  )
}

/** The command line stands between an MCP client and one folder, and downloads kits as needed. */
export function AgentCommandLine() {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
      <Box title="Your agent" sub="Claude Code, Codex, Cursor" />
      <span />
      <Box title="npm" sub="where kits are published" />
      <Down label="MCP" />
      <span />
      <Down label="on first use" />
      <Box title="kition command line" sub="runs the kits, no window" accent />
      <Left label="starts" />
      <Box title=".kition/kits" sub="in your home folder" mono />
      <Down label="edits" />
      <span />
      <span />
      <Box title="Your files" sub="one folder" />
    </div>
  )
}

/** Kition Desktop and the command line each keep their own kits. */
export function AgentTwoKitSets() {
  return (
    <div className="grid grid-cols-2 gap-x-3 sm:gap-x-6">
      <Frame name="Kition Desktop">
        <Box title="Kits with a window" sub="inside the app" className="flex-1" />
      </Frame>
      <Frame name="kition command line">
        <Box title="Kits without a window" sub="in .kition/kits" accent className="flex-1" />
      </Frame>
      <Down label="used by" />
      <Down label="listed by" />
      <Box title="Editors and AI Chat" />
      <Box title="kition kit list" mono />
    </div>
  )
}
