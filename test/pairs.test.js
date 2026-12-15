const { test } = require('node:test')
const assert = require('node:assert/strict')
const { forComments } = require('../pairs')
const types = { Comment: 1, String: 2, RegEx: 3, Other: 0 }

test('preserves language exclusions, quote and multi-character rules', () => {
  const pairs = [['(', ')'], { open: '[', close: ']', notIn: ['string'] },
    { open: '{', close: '}', notIn: ['comment'] },
    { open: '"', close: '"', notIn: ['string', 'regex'] }, ['${', '}']]
  assert.deepEqual(forComments(pairs, types), [
    { open: '(', close: ')', notIn: [1] },
    { open: '[', close: ']', notIn: [2, 1] },
    { open: '{', close: '}', notIn: [1] },
    { open: '"', close: '"', notIn: [2, 3] },
    { open: '${', close: '}', notIn: [] }
  ])
})

test('skips unnecessary or unsupported overrides', () => {
  assert.equal(forComments([], types), undefined)
  assert.equal(forComments([{ open: '(', close: ')', notIn: ['comment'] }], types), undefined)
  assert.equal(forComments([['(', ')'], { open: '<', close: '>', beforeText: 'x' }], types), undefined)
})
