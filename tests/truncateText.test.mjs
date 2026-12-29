import assert from 'node:assert/strict'
import test from 'node:test'
import { truncateText } from '../src/lib/utils.ts'

const title = '1234567890123456789😀'

test('keeps an emoji that fits exactly at the session title limit', () => {
  assert.equal(truncateText(title, 20), title)
})

test('adds the suffix after the complete emoji for longer titles', () => {
  assert.equal(truncateText(title + 'x', 20), title + '..')
})

test('preserves empty and ASCII title behavior', () => {
  assert.equal(truncateText('', 3), '')
  assert.equal(truncateText('abc', 3), 'abc')
  assert.equal(truncateText('abcd', 3), 'abc..')
})
