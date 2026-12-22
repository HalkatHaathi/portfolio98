// revolutions per second for the fan's keys 0-3; 1 is a lazy, about-to-stop turn
export const FAN_RPS = [0, 0.14, 0.8, 2.6];

// ease towards the chosen speed, so the blades spin up and coast down like a heavy motor
export function stepFan(fan, dt) {
  fan.rps += (FAN_RPS[fan.key] - fan.rps) * Math.min(dt * 0.9, 1);
  if (fan.key === 0 && fan.rps < 0.02) fan.rps = 0;
  fan.turn = (fan.turn + fan.rps * dt) % 1;
}

// three identical blades: the sheet only covers a third of a turn
export const fanFrame = (turn, frames) => Math.floor(turn * 3 * frames) % frames;
