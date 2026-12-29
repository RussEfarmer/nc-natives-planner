import { afterEach, describe, expect, it, vi } from 'vitest'
import { fetchVocabulary } from './api'

const goodAnswer = {
  light: [{ id: 'FULL_SUN', code: 1, label: 'Full sun (6 or more hours of direct sunlight a day)' }],
  soilDrainage: [{ id: 'MOIST', code: 4, label: 'Moist' }],
  soilPh: [{ id: 'ACID', code: 1, label: 'Acid (<6.0)' }],
  ncRegion: [{ id: 'PIEDMONT', code: 3, label: 'Piedmont' }],
}

const UNREADABLE = 'the server sent an answer that the page cannot read'
const NO_ANSWER = 'no answer from the server'

/** Replaces the browser's `fetch` with a stand-in that gives this answer. */
function serverAnswers(body: string, status = 200) {
  vi.stubGlobal('fetch', async () => new Response(body, { status }))
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('fetchVocabulary', () => {
  it('returns the four lists from a good answer', async () => {
    serverAnswers(JSON.stringify(goodAnswer))

    await expect(fetchVocabulary()).resolves.toEqual(goodAnswer)
  })

  it.each([
    ['an empty object', {}],
    ['nothing', null],
    ['a list', []],
    ['three of the four lists', { ...goodAnswer, ncRegion: undefined }],
    ['a list that is not a list', { ...goodAnswer, light: 'Full sun' }],
  ])('fails with a plain message when the answer is %s', async (_name, body) => {
    serverAnswers(JSON.stringify(body))

    await expect(fetchVocabulary()).rejects.toThrow(UNREADABLE)
  })

  it('fails with a plain message when the answer is not JSON', async () => {
    serverAnswers('<!doctype html><title>Some other program</title>')

    await expect(fetchVocabulary()).rejects.toThrow(UNREADABLE)
  })

  it('says there is no answer when the call itself fails', async () => {
    vi.stubGlobal('fetch', async () => {
      throw new TypeError('fetch failed')
    })

    await expect(fetchVocabulary()).rejects.toThrow(NO_ANSWER)
  })

  it.each([502, 503, 504])('says there is no answer for status %i, which Vite sends when the server is down', async (status) => {
    serverAnswers('', status)

    await expect(fetchVocabulary()).rejects.toThrow(NO_ANSWER)
  })

  it('names the status when the server answers with an error', async () => {
    serverAnswers('Not Found', 404)

    await expect(fetchVocabulary()).rejects.toThrow('the server answered with status 404')
  })
})
