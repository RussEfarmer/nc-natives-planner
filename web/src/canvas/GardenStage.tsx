import type Konva from 'konva'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { Layer, Rect, Shape, Stage, Text } from 'react-konva'
import { feetToScreen, fitGround, panBy, screenToFeet, wheelZoomFactor, zoomAt } from '../model/view'
import type { Point, Size, View } from '../model/view'

type Props = {
  /** Size of the ground, in feet. */
  widthFt: number
  lengthFt: number
}

const KEY_ZOOM = 1.25
const KEY_PAN_PIXELS = 40
/** Below this many pixels per foot, the 1-foot lines are too close together to draw. */
const MIN_SCALE_FOR_FOOT_LINES = 6
/** Below this many pixels per foot, the ruler labels every 10 feet would overlap. */
const MIN_SCALE_FOR_10FT_LABELS = 4

/**
 * The ground, drawn from above, with a 1-foot grid.
 *
 * Wheel or + and - zoom. Middle-button drag or the arrow keys pan. 0 shows the
 * whole ground again.
 */
export function GardenStage({ widthFt, lengthFt }: Props) {
  const holderRef = useRef<HTMLDivElement>(null)
  const [canvasSize, setCanvasSize] = useState<Size | null>(null)
  // The view the user has chosen by panning or zooming. Null means "show the whole ground".
  const [chosenView, setView] = useState<View | null>(null)
  // Where the pointer is on the canvas, in pixels. Null when it is off the canvas.
  const [pointerPixel, setPointerPixel] = useState<Point | null>(null)
  // The last pointer position while the middle button is held, or null when not panning.
  const panFrom = useRef<Point | null>(null)

  // Keep the canvas the same size as the area it sits in.
  useLayoutEffect(() => {
    const holder = holderRef.current!
    const measure = () => setCanvasSize({ width: holder.clientWidth, height: holder.clientHeight })
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(holder)
    return () => observer.disconnect()
  }, [])

  // Nothing can be drawn until the canvas size is known.
  const view = canvasSize
    ? (chosenView ?? fitGround({ width: widthFt, height: lengthFt }, canvasSize))
    : null

  // Feet are worked out from the view on every draw, so the readout cannot lag behind a pan or zoom.
  const pointerFeet = view && pointerPixel ? screenToFeet(view, pointerPixel) : null

  // The canvas is the first control on the page, so the keys work at once.
  useEffect(() => {
    holderRef.current?.focus()
  }, [])

  /**
   * Changes the view, starting from the view as it is now. Several mouse
   * events can arrive before React draws again, so each change is applied to
   * the latest view and not to the one from the last draw.
   */
  function changeView(change: (current: View) => View) {
    if (!view) return
    const shown = view
    setView((chosen) => change(chosen ?? shown))
  }

  function handleWheel(event: Konva.KonvaEventObject<WheelEvent>) {
    event.evt.preventDefault()
    const pointer = event.target.getStage()?.getPointerPosition()
    if (!pointer) return
    const factor = wheelZoomFactor(event.evt.deltaY)
    // A sideways scroll has no up or down amount, so there is nothing to zoom.
    if (factor === 1) return
    changeView((current) => zoomAt(current, pointer, factor))
  }

  function handleMouseDown(event: Konva.KonvaEventObject<MouseEvent>) {
    if (event.evt.button !== 1) return
    // Stops the browser from starting its own middle-button scrolling.
    event.evt.preventDefault()
    panFrom.current = { x: event.evt.clientX, y: event.evt.clientY }
  }

  function handleMouseMove(event: Konva.KonvaEventObject<MouseEvent>) {
    if (panFrom.current) {
      const dx = event.evt.clientX - panFrom.current.x
      const dy = event.evt.clientY - panFrom.current.y
      panFrom.current = { x: event.evt.clientX, y: event.evt.clientY }
      changeView((current) => panBy(current, dx, dy))
    }
    setPointerPixel(event.target.getStage()?.getPointerPosition() ?? null)
  }

  function stopPanning() {
    panFrom.current = null
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (!view || !canvasSize) return
    if (event.ctrlKey || event.altKey || event.metaKey) return
    const center = { x: canvasSize.width / 2, y: canvasSize.height / 2 }
    switch (event.key) {
      case 'ArrowLeft':
        changeView((current) => panBy(current, KEY_PAN_PIXELS, 0))
        break
      case 'ArrowRight':
        changeView((current) => panBy(current, -KEY_PAN_PIXELS, 0))
        break
      case 'ArrowUp':
        changeView((current) => panBy(current, 0, KEY_PAN_PIXELS))
        break
      case 'ArrowDown':
        changeView((current) => panBy(current, 0, -KEY_PAN_PIXELS))
        break
      case '+':
      case '=':
        changeView((current) => zoomAt(current, center, KEY_ZOOM))
        break
      case '-':
        changeView((current) => zoomAt(current, center, 1 / KEY_ZOOM))
        break
      case '0':
        setView(null)
        break
      default:
        return
    }
    event.preventDefault()
  }

  const onGround =
    pointerFeet !== null &&
    pointerFeet.x >= 0 &&
    pointerFeet.x <= widthFt &&
    pointerFeet.y >= 0 &&
    pointerFeet.y <= lengthFt

  return (
    <section className="ground">
      <div
        ref={holderRef}
        className="stage-holder"
        tabIndex={0}
        aria-label="Ground plan"
        onKeyDown={handleKeyDown}
      >
        {canvasSize && view && (
          <Stage
            width={canvasSize.width}
            height={canvasSize.height}
            onWheel={handleWheel}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={stopPanning}
            onMouseLeave={() => {
              stopPanning()
              setPointerPixel(null)
            }}
          >
            {/* Everything in this layer is positioned in feet. The layer's scale turns feet into pixels. */}
            <Layer x={view.x} y={view.y} scaleX={view.scale} scaleY={view.scale} listening={false}>
              <Rect width={widthFt} height={lengthFt} fill="#f3efe2" />
              {view.scale >= MIN_SCALE_FOR_FOOT_LINES && (
                <GridLines widthFt={widthFt} lengthFt={lengthFt} everyFt={1} color="#d9d3c0" />
              )}
              <GridLines widthFt={widthFt} lengthFt={lengthFt} everyFt={10} color="#a39c85" />
              <Rect
                width={widthFt}
                height={lengthFt}
                stroke="#4a4636"
                strokeWidth={2}
                strokeScaleEnabled={false}
              />
            </Layer>
            {/* Ruler labels stay the same size on screen, so they sit in a layer that is not scaled. */}
            <Layer listening={false}>
              <RulerLabels widthFt={widthFt} lengthFt={lengthFt} view={view} />
            </Layer>
          </Stage>
        )}
      </div>
      <p className="status-line">
        <span className="readout">
          {onGround ? `${pointerFeet.x.toFixed(1)} ft across, ${pointerFeet.y.toFixed(1)} ft down` : 'Pointer is off the ground'}
        </span>
        <span className="readout">{view ? `${view.scale.toFixed(1)} pixels per foot` : ''}</span>
        <span>
          Zoom: mouse wheel, or + and -. Pan: drag with the middle button, or the arrow keys. Show all: 0.
        </span>
      </p>
    </section>
  )
}

/** Straight lines across the whole ground, one every `everyFt` feet, drawn in one pass. */
function GridLines(props: { widthFt: number; lengthFt: number; everyFt: number; color: string }) {
  const { widthFt, lengthFt, everyFt, color } = props
  return (
    <Shape
      stroke={color}
      strokeWidth={1}
      // Keeps the lines one pixel wide however far the view is zoomed.
      strokeScaleEnabled={false}
      perfectDrawEnabled={false}
      sceneFunc={(context, shape) => {
        context.beginPath()
        for (let x = everyFt; x < widthFt; x += everyFt) {
          context.moveTo(x, 0)
          context.lineTo(x, lengthFt)
        }
        for (let y = everyFt; y < lengthFt; y += everyFt) {
          context.moveTo(0, y)
          context.lineTo(widthFt, y)
        }
        context.strokeShape(shape)
      }}
    />
  )
}

/** Distances in feet, written along the top and left edges of the ground. */
function RulerLabels(props: { widthFt: number; lengthFt: number; view: View }) {
  const { widthFt, lengthFt, view } = props
  const everyFt = view.scale >= MIN_SCALE_FOR_10FT_LABELS ? 10 : 50
  const labels = []
  for (let x = 0; x <= widthFt; x += everyFt) {
    const at = feetToScreen(view, { x, y: 0 })
    labels.push(<Text key={`x${x}`} x={at.x - 20} y={at.y - 16} width={40} align="center" text={String(x)} fontSize={12} fill="#4a4636" />)
  }
  for (let y = everyFt; y <= lengthFt; y += everyFt) {
    const at = feetToScreen(view, { x: 0, y })
    labels.push(<Text key={`y${y}`} x={at.x - 46} y={at.y - 6} width={40} align="right" text={String(y)} fontSize={12} fill="#4a4636" />)
  }
  return <>{labels}</>
}
