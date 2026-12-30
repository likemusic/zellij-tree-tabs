import type { Register } from 'claude-code'

// Esc and Ctrl+C end a turn without the Stop hook, so vtabs-work.sh never hears
// that the pane went idle and its spinner turns until the next prompt.
export const register: Register = on => {
  on('turn.complete', async ($, e, next) => {
    // a subagent's end is counted by its own SubagentStop hook
    if (e.reason === 'aborted' && !e.agentId) {
      await $.process.run(['sh', '-c', 'exec "$HOME/.config/zellij/vtabs-work.sh" interrupt'], {
        env: await $.process.hookEnv(),
        timeoutMs: 10000,
      })
    }
    return next(e)
  })
}
