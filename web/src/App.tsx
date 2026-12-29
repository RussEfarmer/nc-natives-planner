import { useEffect, useState } from 'react'
import { fetchVocabulary } from './api'
import type { Vocabulary } from './api'
import { GardenStage } from './canvas/GardenStage'

// Until plans can be created (part 4), the page shows one fixed ground.
const GROUND_WIDTH_FT = 80
const GROUND_LENGTH_FT = 60

type ServerState =
  | { kind: 'waiting' }
  | { kind: 'connected'; vocabulary: Vocabulary }
  | { kind: 'failed'; reason: string }

export default function App() {
  const [server, setServer] = useState<ServerState>({ kind: 'waiting' })

  useEffect(() => {
    fetchVocabulary().then(
      (vocabulary) => setServer({ kind: 'connected', vocabulary }),
      (error: Error) => setServer({ kind: 'failed', reason: error.message }),
    )
  }, [])

  return (
    <div className="app">
      <header className="top-bar">
        <h1>NC Native Plant Planner</h1>
        <span>
          Ground: {GROUND_WIDTH_FT} ft by {GROUND_LENGTH_FT} ft
        </span>
        <ServerStatus server={server} />
      </header>
      <GardenStage widthFt={GROUND_WIDTH_FT} lengthFt={GROUND_LENGTH_FT} />
    </div>
  )
}

/** One line that says whether the Spring Boot server answered. It is empty until the answer is known. */
function ServerStatus({ server }: { server: ServerState }) {
  if (server.kind === 'waiting') {
    return <span className="server-status" role="status" />
  }
  if (server.kind === 'failed') {
    return (
      <span className="server-status failed" role="status">
        Server not reachable ({server.reason}). Plant lists and saving will not work. Drawing still works.
      </span>
    )
  }
  const { light, soilDrainage, soilPh, ncRegion } = server.vocabulary
  return (
    <span className="server-status" role="status">
      Server connected. NC State terms loaded: {light.length} light, {soilDrainage.length} soil drainage,{' '}
      {soilPh.length} soil pH, {ncRegion.length} regions.
    </span>
  )
}
