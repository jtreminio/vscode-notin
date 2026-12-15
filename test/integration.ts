import assert from 'node:assert/strict'
import * as vscode from 'vscode'

export async function run() {
  const extension = vscode.extensions.getExtension('jtreminio.vscode-notin')
  assert.ok(extension)
  await extension.activate()
  for (const [language, comment] of [
    ['python', '#'],
    ['javascript', '//'],
    ['typescript', '//'],
  ] as const) {
    const doc = await vscode.workspace.openTextDocument({ language })
    const editor = await vscode.window.showTextDocument(doc)
    await new Promise((resolve) => setTimeout(resolve, 1000))
    const cases: [string, boolean][] = [
      ['x = ', false],
      [`${comment} text `, true],
      [`x = 1 ${comment} `, true],
      ['"text ', false],
    ]
    if (language !== 'python') cases.push(['/* text ', true])
    for (const [prefix, inComment] of cases) {
      for (const [open, close] of [
        ['(', ')'],
        ['[', ']'],
        ['{', '}'],
      ] as const) {
        await editor.edit((edit) =>
          edit.replace(
            new vscode.Range(doc.positionAt(0), doc.positionAt(doc.getText().length)),
            prefix,
          ),
        )
        const end = doc.positionAt(prefix.length)
        editor.selection = new vscode.Selection(end, end)
        await vscode.commands.executeCommand('type', { text: open })
        assert.equal(
          doc.getText(),
          prefix + open + (inComment ? '' : close),
          `${language} ${doc.getText()}`,
        )
      }
    }
    console.log(`Passed typing tests for ${language}`)
    await vscode.commands.executeCommand('workbench.action.revertAndCloseActiveEditor')
  }
}
