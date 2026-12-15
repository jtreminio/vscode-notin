const vscode = require('vscode')
const assert = require('node:assert/strict')

exports.run = async () => {
  await vscode.extensions.getExtension('jtreminio.vscode-notin').activate()
  for (const [language, comment] of [['python', '#'], ['javascript', '//']]) {
    const doc = await vscode.workspace.openTextDocument({ language })
    const editor = await vscode.window.showTextDocument(doc)
    await new Promise(resolve => setTimeout(resolve, 1000))
    for (const [prefix, inComment] of [['x = ', false], [comment + ' text ', true],
      ['x = 1 ' + comment + ' ', true], ['"text ', false],
      ...(language === 'javascript' ? [['/* text ', true]] : [])]) {
      for (const [open, close] of ['()', '[]', '{}']) {
        await editor.edit(edit => edit.replace(new vscode.Range(doc.positionAt(0),
          doc.positionAt(doc.getText().length)), prefix))
        const end = doc.positionAt(prefix.length)
        editor.selection = new vscode.Selection(end, end)
        await vscode.commands.executeCommand('type', { text: open })
        assert.equal(doc.getText(), prefix + open + (inComment ? '' : close), language + ' ' + doc.getText())
      }
    }
    console.log('Passed typing tests for ' + language)
    await vscode.commands.executeCommand('workbench.action.revertAndCloseActiveEditor')
  }
}
