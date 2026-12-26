/**
 * GitHub's mark in outline, for "Sign in with GitHub". A provider's mark is its trademark, so it
 * is drawn here, where the provider is named, and is not part of the Tessera icon set.
 */
export function GithubMark({ size = 20 }: { size?: number }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M15 22v-4a4.5 4.5 0 0 0 -1 -3.5c3 0 6 -2 6 -5.5c0 -1.5 -0.5 -2.5 -1 -3.5c0.5 -1 0.5 -2.5 0 -3.5c0 0 -1 0 -3 1.5c-2.5 -0.5 -5.5 -0.5 -8 0c-2 -1.5 -3 -1.5 -3 -1.5c-0.5 1 -0.5 2.5 0 3.5c-0.5 1 -1 2 -1 3.5c0 3.5 3 5.5 6 5.5c-0.5 0.5 -1 1.5 -1 3.5v4" />
      <path d="M9 18c-4.5 2 -5 -2 -7 -2" />
    </svg>
  )
}
