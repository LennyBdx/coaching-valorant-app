/** Topics in reading order. `lead` is the idea to remember when nothing else is read. */
export const FUNDAMENTALS = [
  { id: 'communication', group: 'Talk', label: 'Communication', lead: 'Clear, brief, assertive. And every call gets an answer.' },
  { id: 'keywords', group: 'Talk', label: 'Keywords', lead: 'One word, and the five of us understand the same thing.' },
  { id: 'leading', group: 'Talk', label: 'Leading and IGL', lead: 'Leading is everyone’s job, not only the IGL’s.' },
  { id: 'trading', group: 'Fight', label: 'Trading', lead: 'Open the fight so that a teammate can refrag.' },
  { id: 'spacing', group: 'Fight', label: 'Spacing and contacting', lead: 'Good spacing means better trades and faster reactions.' },
  { id: 'numerical', group: 'Fight', label: 'Numerical situations', lead: 'More players, play safer. Fewer players, take more risks.' },
  { id: 'bunker', group: 'Fight', label: 'Bunker and low HP', lead: 'Win time for the rotation, and let the right player go first.' },
  { id: 'pmar', group: 'Play the round', label: 'PMAR', lead: 'Pre-round, mid-round, after plant, retake. One plan for each.' },
  { id: 'plays', group: 'Play the round', label: 'Types of plays', lead: 'Eight ways to take a round. Know which one we are playing.' },
  { id: 'tempo', group: 'Play the round', label: 'Tempo', lead: 'Show them a rhythm, then break it.' },
  { id: 'mapcontrol', group: 'Play the round', label: 'Map control', lead: 'Understand how they play before you choose what to control.' },
  { id: 'retakes', group: 'Play the round', label: 'Retakes and rotations', lead: 'Regroup, count the utility, go together. The smoker never goes first.' },
  { id: 'roles', group: 'Build the team', label: 'Roles', lead: 'What the team expects from each player.' },
  { id: 'economy', group: 'Build the team', label: 'Economy', lead: 'Keep enough for the next buy, and use your ultimates.' },
  { id: 'philosophy', group: 'Build the team', label: 'Team philosophy', lead: 'A practice is good when it reaches its goal, whatever the score.' },
] as const;

export type TopicId = typeof FUNDAMENTALS[number]['id'];
