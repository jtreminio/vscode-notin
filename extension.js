const vscode = require('vscode')
const { parse } = require('jsonc-parser')
const { forComments } = require('./pairs')

async function configure(id, context) {
  let pairs, brackets
  for (const extension of vscode.extensions.all) {
    const languages = extension.packageJSON.contributes?.languages ?? []
    for (const language of languages) {
      if (language.id !== id || !language.configuration) continue
      const uri = vscode.Uri.joinPath(extension.extensionUri, language.configuration)
      const errors = []
      const config = parse(Buffer.from(await vscode.workspace.fs.readFile(uri)).toString(),
        errors, { allowTrailingComma: true })
      if (errors.length) throw new Error('Invalid language configuration in ' + uri)
      pairs = config.autoClosingPairs ?? pairs
      brackets = config.brackets ?? brackets
    }
  }
  const autoClosingPairs = forComments(pairs ?? brackets ?? [], vscode.SyntaxTokenType)
  if (autoClosingPairs) {
    context.subscriptions.push(vscode.languages.setLanguageConfiguration(id, { autoClosingPairs }))
  }
}

function activate(context) {
  const pending = new Map()
  function open({ languageId }) {
    if (!pending.has(languageId)) {
      pending.set(languageId, configure(languageId, context).catch(error => {
        console.warn('NotIn Comments skipped ' + languageId, error)
      }))
    }
    return pending.get(languageId)
  }
  context.subscriptions.push(vscode.workspace.onDidOpenTextDocument(open))
  return Promise.all(vscode.workspace.textDocuments.map(open))
}

module.exports = { activate }
