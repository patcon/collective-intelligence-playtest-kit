/** How many participants are connected: "0 participants", "1 participant", "10 participants". */
export function participantCount(count: number): string {
  return `${count} ${count === 1 ? 'participant' : 'participants'}`;
}
