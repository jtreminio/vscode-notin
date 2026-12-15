import { type ParseError, parse } from 'jsonc-parser'
import * as vscode from 'vscode'
import { forComments } from './pairs'

interface Language {
  id: string
  configuration?: string
}

interface Config {
  autoClosingPairs?: unknown[]
  brackets?: unknown[]
}

async function configure(id: string, context: vscode.ExtensionContext) {
  let pairs: unknown[] | undefined
  let brackets: unknown[] | undefined
  for (const extension of vscode.extensions.all) {
    const languages: Language[] = extension.packageJSON.contributes?.languages ?? []
    for (const language of languages) {
      if (language.id !== id || !language.configuration) continue
      const uri = vscode.Uri.joinPath(extension.extensionUri, language.configuration)
      const errors: ParseError[] = []
      const config: Config = parse(
        Buffer.from(await vscode.workspace.fs.readFile(uri)).toString(),
        errors,
        { allowTrailingComma: true },
      )
      if (errors.length) throw new Error(`Invalid language configuration in ${uri}`)
      pairs = config.autoClosingPairs ?? pairs
      brackets = config.brackets ?? brackets
    }
  }
  const autoClosingPairs = forComments(pairs ?? brackets ?? [], vscode.SyntaxTokenType)
  if (autoClosingPairs) {
    context.subscriptions.push(vscode.languages.setLanguageConfiguration(id, { autoClosingPairs }))
  }
}

export function activate(context: vscode.ExtensionContext) {
  const pending = new Map<string, Promise<void>>()
  function open({ languageId }: vscode.TextDocument) {
    if (!pending.has(languageId)) {
      pending.set(
        languageId,
        configure(languageId, context).catch((error) => {
          console.warn(`NotIn Comments skipped ${languageId}`, error)
        }),
      )
    }
    return pending.get(languageId)
  }
  context.subscriptions.push(vscode.workspace.onDidOpenTextDocument(open))
  return Promise.all(vscode.workspace.textDocuments.map(open))
}
