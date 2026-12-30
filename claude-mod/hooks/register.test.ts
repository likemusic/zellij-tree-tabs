import { expect, test } from 'claude-code/testing'

function calls(on: any) {
  const seen: { argv: string[]; env?: Record<string, string> }[] = []
  on('process.run', (_$: any, e: any) => {
    seen.push({ argv: [...e.argv], env: e.init?.env })
    return { value: { exitCode: 0, stdout: '', stderr: '' } }
  })
  on('process.hookEnv', () => ({ value: { ZELLIJ: '0', ZELLIJ_PANE_ID: '10' } }))
  on('turn.complete', (_$: any, e: any) => ({ text: e.answer }))
  return seen
}
const end = (reason: string, agentId?: string) => ({ turnId: 't', reason, answer: '', durationMs: 1, isAborted: reason === 'aborted', ...(agentId ? { agentId } : {}) })

test('ход прерван — vtabs-work.sh получает interrupt с окружением хука', async ($, on) => {
  const seen = calls(on)
  await ($ as any).turn.complete(end('aborted'))
  expect(seen.length).toBe(1)
  expect(seen[0]?.argv.at(-1)).toContain('vtabs-work.sh" interrupt')
  expect(seen[0]?.env?.ZELLIJ_PANE_ID).toBe('10')
})

test('обычный ответ, ошибка и конец субагента сигнал не шлют', async ($, on) => {
  const seen = calls(on)
  await ($ as any).turn.complete(end('answer'))
  await ($ as any).turn.complete(end('error'))
  await ($ as any).turn.complete(end('aborted', 'agent-1'))
  expect(seen.length).toBe(0)
})
