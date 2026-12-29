import { describe, expect, it } from 'vitest'
import {
  MAX_NOTCHES_PER_WHEEL_EVENT,
  MAX_SCALE,
  MIN_SCALE,
  WHEEL_NOTCH_DELTA,
  WHEEL_NOTCH_ZOOM,
  feetToScreen,
  fitGround,
  panBy,
  screenToFeet,
  wheelZoomFactor,
  zoomAt,
} from './view'
import type { Point, View } from './view'

// 12 pixels per foot, with the ground's top-left corner at pixel (150, -40).
const view: View = { scale: 12, x: 150, y: -40 }

function expectSamePoint(actual: Point, expected: Point) {
  expect(actual.x).toBeCloseTo(expected.x, 9)
  expect(actual.y).toBeCloseTo(expected.y, 9)
}

describe('feet and pixels', () => {
  it('puts a point in feet at the right pixel', () => {
    // 10 ft across is 120 pixels right of the corner; 5 ft down is 60 pixels below it.
    expect(feetToScreen(view, { x: 10, y: 5 })).toEqual({ x: 270, y: 20 })
  })

  it('converts feet to pixels and back to the same point', () => {
    const feet = { x: 37.25, y: 12.5 }
    expectSamePoint(screenToFeet(view, feetToScreen(view, feet)), feet)
  })

  it('converts pixels to feet and back to the same point', () => {
    const pixel = { x: 613, y: 248 }
    expectSamePoint(feetToScreen(view, screenToFeet(view, pixel)), pixel)
  })
})

describe('zoomAt', () => {
  const pointer = { x: 400, y: 300 }

  it('changes the scale by the factor', () => {
    expect(zoomAt(view, pointer, 1.5).scale).toBeCloseTo(18, 9)
    expect(zoomAt(view, pointer, 0.5).scale).toBeCloseTo(6, 9)
  })

  it('keeps the spot under the pointer in place', () => {
    const spot = screenToFeet(view, pointer)
    expectSamePoint(screenToFeet(zoomAt(view, pointer, 1.5), pointer), spot)
    expectSamePoint(screenToFeet(zoomAt(view, pointer, 0.5), pointer), spot)
  })

  it('stops at the maximum scale and still keeps the spot in place', () => {
    const zoomed = zoomAt(view, pointer, 1000)
    expect(zoomed.scale).toBe(MAX_SCALE)
    expectSamePoint(screenToFeet(zoomed, pointer), screenToFeet(view, pointer))
  })

  it('stops at the minimum scale and still keeps the spot in place', () => {
    const zoomed = zoomAt(view, pointer, 0.001)
    expect(zoomed.scale).toBe(MIN_SCALE)
    expectSamePoint(screenToFeet(zoomed, pointer), screenToFeet(view, pointer))
  })
})

describe('wheelZoomFactor', () => {
  it('gives no zoom for a scroll amount of 0', () => {
    // A sideways scroll (Shift+wheel, a tilt wheel) reports 0 for the up and down amount.
    expect(wheelZoomFactor(0)).toBe(1)
  })

  it('zooms in by one step for a notch up and out by the same step for a notch down', () => {
    expect(wheelZoomFactor(-WHEEL_NOTCH_DELTA)).toBeCloseTo(WHEEL_NOTCH_ZOOM, 9)
    expect(wheelZoomFactor(WHEEL_NOTCH_DELTA)).toBeCloseTo(1 / WHEEL_NOTCH_ZOOM, 9)
  })

  it('takes a much smaller step for a small touchpad movement than for a notch', () => {
    const small = wheelZoomFactor(-4)
    expect(small).toBeGreaterThan(1)
    expect(small - 1).toBeLessThan((WHEEL_NOTCH_ZOOM - 1) / 10)

    // 25 movements of 4 add up to one notch of 100, and they zoom as far as one notch.
    let total = 1
    for (let i = 0; i < 25; i++) total *= small
    expect(total).toBeCloseTo(WHEEL_NOTCH_ZOOM, 9)
  })

  it('limits one very large scroll amount to the maximum step, in both directions', () => {
    const maxStep = WHEEL_NOTCH_ZOOM ** MAX_NOTCHES_PER_WHEEL_EVENT
    expect(wheelZoomFactor(-100000)).toBeCloseTo(maxStep, 9)
    expect(wheelZoomFactor(100000)).toBeCloseTo(1 / maxStep, 9)
  })
})

describe('panBy', () => {
  it('moves the view by the given pixels and keeps the scale', () => {
    expect(panBy(view, 25, -10)).toEqual({ scale: 12, x: 175, y: -50 })
  })

  it('leaves the view it was given unchanged', () => {
    const before = { ...view }
    panBy(view, 25, -10)
    expect(view).toEqual(before)
  })
})

describe('fitGround', () => {
  // With the 32-pixel margin, this canvas leaves 800 by 400 pixels for the ground.
  const canvas = { width: 864, height: 464 }

  it('fits a wide ground to the width and centers it down the canvas', () => {
    // 100 ft into 800 pixels is 8 pixels per foot. The ground is then 160 pixels tall.
    expect(fitGround({ width: 100, height: 20 }, canvas)).toEqual({ scale: 8, x: 32, y: 152 })
  })

  it('fits a tall ground to the height and centers it across the canvas', () => {
    // 100 ft into 400 pixels is 4 pixels per foot. The ground is then 80 pixels wide.
    expect(fitGround({ width: 20, height: 100 }, canvas)).toEqual({ scale: 4, x: 392, y: 32 })
  })

  it('never goes below the minimum scale for a very large ground', () => {
    // 5,000 ft would need 0.08 pixels per foot. The view stays at the minimum and stays centered.
    const fitted = fitGround({ width: 5000, height: 5000 }, canvas)
    expect(fitted.scale).toBe(MIN_SCALE)
    expect(fitted.x).toBe((864 - 5000 * MIN_SCALE) / 2)
    expect(fitted.y).toBe((464 - 5000 * MIN_SCALE) / 2)
  })
})
