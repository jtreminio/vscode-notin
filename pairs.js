const targets = new Map([['(', ')'], ['[', ']'], ['{', '}']])

function forComments(pairs, types) {
  const tokens = { string: types.String, comment: types.Comment, regex: types.RegEx, other: types.Other }
  let changed = false
  const result = []
  for (const pair of pairs) {
    const [open, close] = Array.isArray(pair) ? pair : [pair.open, pair.close]
    // Leave the whole language alone if the public API cannot represent a rule.
    if (typeof open !== 'string' || typeof close !== 'string' || pair.beforeText) return
    const notIn = (pair.notIn ?? []).map(name => tokens[name])
    if (notIn.some(value => typeof value !== 'number')) return
    if (targets.get(open) === close && !notIn.includes(types.Comment)) {
      notIn.push(types.Comment)
      changed = true
    }
    result.push({ open, close, notIn })
  }
  if (changed) return result
}

module.exports = { forComments }
