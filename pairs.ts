import type { AutoClosingPair, SyntaxTokenType } from 'vscode'

const targets = new Map([
  ['(', ')'],
  ['[', ']'],
  ['{', '}'],
])
type TokenTypes = Pick<typeof SyntaxTokenType, 'Comment' | 'String' | 'RegEx' | 'Other'>

export function forComments(
  pairs: readonly unknown[],
  types: TokenTypes,
): AutoClosingPair[] | undefined {
  const tokens = new Map<string, SyntaxTokenType>([
    ['string', types.String],
    ['comment', types.Comment],
    ['regex', types.RegEx],
    ['other', types.Other],
  ])
  let changed = false
  const result: AutoClosingPair[] = []
  for (const pair of pairs) {
    // Skip the entire override if a rule cannot be represented by the public API.
    if (!pair || typeof pair !== 'object' || 'beforeText' in pair) return
    const open: unknown = Array.isArray(pair) ? pair[0] : 'open' in pair && pair.open
    const close: unknown = Array.isArray(pair) ? pair[1] : 'close' in pair && pair.close
    if (typeof open !== 'string' || typeof close !== 'string') return
    const exclusions = 'notIn' in pair ? pair.notIn : []
    if (!Array.isArray(exclusions)) return
    const notIn: SyntaxTokenType[] = []
    for (const name of exclusions) {
      if (typeof name !== 'string') return
      const token = tokens.get(name)
      if (token === undefined) return
      notIn.push(token)
    }
    if (targets.get(open) === close && !notIn.includes(types.Comment)) {
      notIn.push(types.Comment)
      changed = true
    }
    result.push({ open, close, notIn })
  }
  if (changed) return result
}
