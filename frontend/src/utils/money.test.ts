import { expect, it } from 'vitest'
import { formatCompactNumber, formatMoneyInput, formatSignedMoney, parseMoney } from './money.ts'

it.each([
  ['1234', 1234],
  ['1234,5', 1234.5],
  ['1.234,56', 1234.56],
  ['-1.234.567,89', -1234567.89],
  ['1234.56', 1234.56],
  ['1.234', 1234],
  ['0', 0],
])('reads %s', (text, expected) => {
  expect(parseMoney(text)).toBe(expected)
})

it.each(['', 'abc', '1,234', '10,001', '1.23,45', '1,234.56', '12.3456', '--5', '1e5', '$ 10'])(
  'rejects "%s"',
  (text) => {
    expect(parseMoney(text)).toBeNull()
  },
)

it.each([0, 1234.5, -999_999_999_999.99])('reads back %d as it is shown to edit it', (value) => {
  expect(parseMoney(formatMoneyInput(value))).toBe(value)
})

it.each([
  [0, '0'],
  [350_000, '350 k'],
  [1_050_000, '1,05 M'],
  [1_400_000, '1,4 M'],
])('shortens %d without changing its value', (value, expected) => {
  expect(formatCompactNumber(value).replace(/\s/g, ' ')).toBe(expected)
})

it.each([
  [100, '+ $ 100,00'],
  [-100.5, '− $ 100,50'],
  [0, '$ 0,00'],
])('shows the sign of %d', (value, expected) => {
  expect(formatSignedMoney(value).replace(/\s/g, ' ')).toBe(expected)
})
