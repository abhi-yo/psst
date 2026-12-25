// Only timing and eligibility live on the server. The goal stays in the browser.
export function endMissions(room) {
  for (const timer of room.missions?.values() || []) clearTimeout(timer)
  room.missions?.clear()
}
export function startRound(player, send) {
  const room = player.room
  room.missions ??= new Map()
  if (room.missionWon || room.missions.has(player)) return
  const duration = 120000
  const timer = setTimeout(() => {
    if (room.missions.get(player) !== timer || player.room !== room) return
    room.missions.delete(player)
    send(player, { type: 'mission-expired', room: room.id })
  }, duration)
  room.missions.set(player, timer)
  send(player, { type: 'mission-start', room: room.id, duration })
}
export function finishRound(player) {
  const room = player.room
  if (!room.missions?.has(player) || room.missionWon) return false
  endMissions(room)
  room.missionWon = true
  return true
}
