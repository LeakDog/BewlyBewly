import { expect, it } from 'vitest'

import { getMenuPosition } from '~/components/VideoCard/utils'

const viewport = { clientWidth: 1360, clientHeight: 768 }
const menu = { offsetWidth: 294, offsetHeight: 476 }

it('aligns a menu below the button when the measured contents fit', () => {
  const button = { top: 266, bottom: 298, left: 348, right: 380 }
  expect(getMenuPosition(button, { ...menu, offsetHeight: 350 }, viewport))
    .toEqual({ top: 298, left: 86 })
})

it('uses the space above a lower card and keeps long labels inside the left edge', () => {
  const button = { top: 600, bottom: 632, left: 210, right: 242 }
  expect(getMenuPosition(button, menu, viewport)).toEqual({ top: 124, left: 8 })
})

it('keeps a full recommendation menu beside the button when neither vertical side fits', () => {
  const button = { top: 266, bottom: 298, left: 348, right: 380 }
  expect(getMenuPosition(button, menu, viewport)).toEqual({ top: 284, left: 54 })
  expect(getMenuPosition({ ...button, left: 168, right: 200 }, menu, viewport))
    .toEqual({ top: 284, left: 200 })
})

it('leaves the backdrop reachable when the menu fills a short, narrow viewport', () => {
  const button = { top: 180, bottom: 212, left: 220, right: 252 }
  const constrained = { offsetWidth: 264, offsetHeight: 344 }
  expect(getMenuPosition(button, constrained, { clientWidth: 280, clientHeight: 360 }))
    .toEqual({ top: 8, left: 8 })
})
