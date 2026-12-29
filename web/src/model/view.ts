// The arithmetic behind pan and zoom. No drawing code here, so it can be tested alone.
//
// Everything in a plan is measured in feet. The screen is measured in pixels.
// A View says how to get from one to the other.

export type Point = { x: number; y: number }
export type Size = { width: number; height: number }

export type View = {
  /** Pixels per foot. */
  scale: number
  /** Where the ground's top-left corner sits inside the canvas, in pixels. */
  x: number
  y: number
}

/** Zoomed all the way out: one acre is about 420 pixels wide. */
export const MIN_SCALE = 2
/** Zoomed all the way in: one square foot is 200 pixels wide. */
export const MAX_SCALE = 200

export function screenToFeet(view: View, pixel: Point): Point {
  return {
    x: (pixel.x - view.x) / view.scale,
    y: (pixel.y - view.y) / view.scale,
  }
}

export function feetToScreen(view: View, feet: Point): Point {
  return {
    x: feet.x * view.scale + view.x,
    y: feet.y * view.scale + view.y,
  }
}

export function panBy(view: View, dxPixels: number, dyPixels: number): View {
  return { ...view, x: view.x + dxPixels, y: view.y + dyPixels }
}

/**
 * Zooms by a factor while keeping the spot under `anchor` (a canvas pixel)
 * where it is, so the ground does not slide away from the pointer.
 */
export function zoomAt(view: View, anchor: Point, factor: number): View {
  const scale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, view.scale * factor))
  const feet = screenToFeet(view, anchor)
  return {
    scale,
    x: anchor.x - feet.x * scale,
    y: anchor.y - feet.y * scale,
  }
}

/** One notch of a mouse wheel zooms in or out by this factor. */
export const WHEEL_NOTCH_ZOOM = 1.1
/** The scroll amount a browser reports for one notch of a mouse wheel. */
export const WHEEL_NOTCH_DELTA = 100
/** The most that one wheel event can zoom, counted in notches. A free-spinning wheel can report a very large amount. */
export const MAX_NOTCHES_PER_WHEEL_EVENT = 3

/**
 * The zoom factor for one wheel event. `deltaY` is the event's scroll amount:
 * below zero when the wheel turns away from the user, which zooms in.
 *
 * The factor follows the amount. A touchpad sends many small amounts, and
 * together they zoom as far as one wheel notch of the same total. An amount
 * of 0 (a sideways scroll) gives 1, which is no zoom.
 */
export function wheelZoomFactor(deltaY: number): number {
  const notches = -deltaY / WHEEL_NOTCH_DELTA
  const limited = Math.max(-MAX_NOTCHES_PER_WHEEL_EVENT, Math.min(MAX_NOTCHES_PER_WHEEL_EVENT, notches))
  return WHEEL_NOTCH_ZOOM ** limited
}

/** The view that shows the whole ground, centered, with a margin around it. */
export function fitGround(ground: Size, canvas: Size, marginPixels = 32): View {
  const roomX = Math.max(1, canvas.width - 2 * marginPixels)
  const roomY = Math.max(1, canvas.height - 2 * marginPixels)
  const wanted = Math.min(roomX / ground.width, roomY / ground.height)
  const scale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, wanted))
  return {
    scale,
    x: (canvas.width - ground.width * scale) / 2,
    y: (canvas.height - ground.height * scale) / 2,
  }
}
