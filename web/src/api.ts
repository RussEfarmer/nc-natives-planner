// Calls to the Spring Boot server. Every call to the server goes through this file.

/** One NC State term, as the server sends it. */
export type Term = {
  /** Stable key, for example "FULL_SUN". */
  id: string
  /** The digit a saved plan stores for this value. 0 is never used: it means "not painted". */
  code: number
  /** NC State's wording, shown on the page as written. */
  label: string
}

export type Vocabulary = {
  light: Term[]
  soilDrainage: Term[]
  soilPh: Term[]
  ncRegion: Term[]
}

const VOCABULARY_LISTS = ['light', 'soilDrainage', 'soilPh', 'ncRegion'] as const

const UNREADABLE_ANSWER = 'the server sent an answer that the page cannot read'

export async function fetchVocabulary(): Promise<Vocabulary> {
  let response: Response
  try {
    response = await fetch('/api/vocabulary')
  } catch {
    throw new Error('no answer from the server')
  }
  // 502, 503 and 504 come from whatever sits in front of the server (Vite, while
  // developing) when the server itself is not running.
  if (response.status >= 502 && response.status <= 504) {
    throw new Error('no answer from the server')
  }
  if (!response.ok) {
    throw new Error(`the server answered with status ${response.status}`)
  }
  // Another program can hold the server's port and answer in its place. The
  // page must report that, not fail later when it reads a list that is not there.
  let answer: unknown
  try {
    answer = await response.json()
  } catch {
    throw new Error(UNREADABLE_ANSWER)
  }
  if (!isVocabulary(answer)) {
    throw new Error(UNREADABLE_ANSWER)
  }
  return answer
}

/** True when the answer holds all four term lists. */
function isVocabulary(answer: unknown): answer is Vocabulary {
  if (typeof answer !== 'object' || answer === null) return false
  const lists = answer as Record<string, unknown>
  return VOCABULARY_LISTS.every((name) => Array.isArray(lists[name]))
}
