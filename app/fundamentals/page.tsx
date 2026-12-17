import type { Metadata } from 'next';
import { Alive, Diagram, Dialogue, Figure, Money, PreRound, ProsCons, Rounds, SayIt, Steps, Waves } from '@/components/fundamentals/Figures';
import { KeywordQuiz } from '@/components/fundamentals/KeywordQuiz';
import { TopicReader } from '@/components/fundamentals/TopicReader';
import { FUNDAMENTALS, type TopicId } from '@/lib/data/fundamentals-nav';

export const metadata: Metadata = {
  title: 'Fundamentals',
  description: 'Communication, trading, economy, roles, tempo: how we play, in fifteen topics.',
};

const Blocks = ({ children }: { children: React.ReactNode }) => <div className="flex flex-col gap-12">{children}</div>;

const Sub = ({ children }: { children: React.ReactNode }) => <h3 className="title mb-5 text-2xl leading-tight">{children}</h3>;

const B = ({ children }: { children: React.ReactNode }) => <strong className="font-semibold text-ink">{children}</strong>;

const Notes = ({ children, three }: { children: React.ReactNode; three?: boolean }) => (
  <div className={`grid gap-x-12 gap-y-8 ${three ? 'sm:grid-cols-2 xl:grid-cols-3' : 'md:grid-cols-2'}`}>{children}</div>
);

function Note({ title, wide, children }: { title: string; wide?: boolean; children: React.ReactNode }) {
  return (
    <article className={`border-t border-line pt-5 ${wide ? 'md:col-span-full' : ''}`}>
      <h3 className="title text-[22px] leading-snug">{title}</h3>
      <div className="mt-3 flex flex-col gap-4 text-[17px] leading-relaxed text-soft [&>ul]:max-w-read [&>p]:max-w-read">{children}</div>
    </article>
  );
}

const List = ({ items }: { items: string[] }) => (
  <ul className="list-disc space-y-2 pl-5 marker:text-muted">{items.map(i => <li key={i}>{i}</li>)}</ul>
);

const Pair = ({ children }: { children: React.ReactNode }) => <div className="grid gap-x-8 gap-y-5 sm:grid-cols-2">{children}</div>;

function Part({ title, children }: { title: string; children: React.ReactNode }) {
  return <div><h4 className="mb-1.5 font-semibold text-ink">{title}</h4>{children}</div>;
}

/** Short terms and what they mean, in two columns from tablet up. */
function Terms({ items }: { items: { term: string; text: string; side?: string }[] }) {
  return (
    <dl className="divide-y divide-line border-y border-line">
      {items.map(i => (
        <div key={i.term} className="grid gap-x-8 gap-y-0.5 py-4 sm:grid-cols-[200px_minmax(0,1fr)]">
          <dt className="title text-xl leading-snug">{i.term}{i.side && <span className="block font-sans text-[15px] font-normal tracking-normal text-muted">{i.side}</span>}</dt>
          <dd className="max-w-read text-[17px] leading-relaxed text-soft">{i.text}</dd>
        </div>
      ))}
    </dl>
  );
}

const META_KEYWORDS = [
  { term: 'Bunker', text: 'Retreat on the bombsite, avoid controlling neutral zones (usually leave mid).' },
  { term: 'Contact', text: 'Shift to a pre-determined checkpoint. Release stuff (smoke, flash, etc.) and go to the bombsite.' },
  { term: 'Anti-flash', text: "After taking a main, call \"I'm anti-flash\" to dodge enemy flash on a retaking situation." },
  { term: 'Parano(ia)', text: 'Enemies can be everywhere.' },
  { term: 'Play anti', text: 'Break enemy abilities coming out, coordinated on post-plant or when taking a main.' },
  { term: 'Flood', text: 'Fast retake.' },
  { term: 'Burger', text: 'Up and down, or double line.' },
];

const TEAM_KEYWORDS = [
  { term: 'Advantage', text: 'Freeze and play safer, we have man advantage.' },
  { term: 'Joker', text: 'You have a timing and can win the round alone. Teammates freeze. You ask them to commit if necessary.' },
  { term: 'Bodyguard', text: 'Cover plant or defuse.' },
  { term: 'Transfer, or Fifa', text: 'Take back space post-plant or on a retake. Force the enemy to use abilities higher on the map without necessarily keeping the space.' },
  { term: 'Inventory', text: 'Call what enemies have and what utility we have. Use before retakes or during post-plants.' },
  { term: 'Banana', text: 'Show presence in one area, cut sound, walk to another area.' },
  { term: 'Chicken', text: 'Utility breaker.' },
];

const ROLES = [
  { term: 'Lurk', text: 'Leverages space secured by the team. Creates timings (flank), cuts off rotations. Prevents enemy vision and forces dangerous angles. Slows the enemy during retakes and executes.' },
  { term: 'Smoke', text: 'Support role. Always favors utility kit over a good weapon. Plays bunker smokes or one-way smokes to maintain area advantage.' },
  { term: 'Anchor, or fix', text: 'Can solo delay a fast execute on CT side. Helps rotation on T side. Responsible for controlling an area on both sides.' },
  { term: 'Catalyst, or initiator', text: 'Partner, secondary role. Complements other roles. Plays a crucial role in team dynamics: enables easier area control and takeover from the dive or entry with abilities.' },
  { term: 'Operator', text: 'Exploits various angles and heights (TP, jump, etc.). Has utility to extract at any time (damage or movement).' },
  { term: 'Dive, or entry', text: 'Uses utilities to open key areas (dive). Pushes the boundaries of secured space (entry). Can play deep retake positions. Must always adapt to which zone is clear.' },
];

const PLAYS = [
  { term: 'Control', side: 'both sides', text: 'Set abilities to control an area of the map.' },
  { term: 'Contact', side: 'both sides', text: 'Cutting noise and playing guns-out while reacting on contact.' },
  { term: 'Reactive', side: 'both sides', text: 'A reactive play on contact of a piece of utility or teammate.' },
  { term: 'Aggro', side: 'both sides', text: 'Aggressive set play relying on pre-defined micro. Used to gain map control, create chaos, or for a duelist to get an entry.' },
  { term: 'Ultimates', side: 'both sides', text: 'Using ultimates to make a variety of plays. Falls into all previous categories, most of the time a win condition.' },
  { term: 'Executes', side: 'attack', text: 'Using pre-defined set pieces of utility to execute into a site.' },
  { term: 'Fake', side: 'both sides', text: 'Trick enemies into a wrong reaction. Use conditioning (macro or micro routine), tempo, ults and metagameplay to sell it.' },
  { term: 'Retake', side: 'both sides', text: 'Using a set of key actions to retake a bombsite or part of a map.' },
];

const TEMPOS = [
  { name: 'Slow tempo', pros: ['Low risk playstyle', 'Easier to take information', 'Easier to control the game', 'Easier to master'], cons: ['Harder for the opponent to read', 'Hard to deal with when opponent has no answers'] },
  { name: 'Medium tempo', pros: ['Mixed tempo', 'Shifts from defaults to fast executes', 'More reliable on good mid-round calls'], cons: ['Harder to master', 'Hard to be in control of the game'] },
  { name: 'Fast tempo', pros: ['High risk, high reward', 'Harder for opponent to read', 'Nobody can stop W-press'], cons: ['Relies a lot on individualism', 'Easy to read and adapt', 'Selling fakes only vs teams that over-rotate early'] },
];

const MONEY = [
  { label: 'Win round', value: 3000 }, { label: 'Third loss in a row', value: 2900 }, { label: 'Second loss in a row', value: 2400 }, { label: 'First loss', value: 1900 },
  { label: 'Plant the spike', value: 300 }, { label: 'Defuse the spike', value: 300 }, { label: 'Kill', value: 200 },
];

const PYRAMID = ['Performance', 'Protocols and strategy', 'Identity', 'Fundamentals', 'Firepower'];

const TOPICS: Record<TopicId, React.ReactNode> = {
  communication: (
    <>
      <Blocks>
    <SayIt no="Can we take long control?" yes="Let's take long control." />
    <Notes>
      <Note title="Calling a flash">
        <Dialogue lines={[{ who: 'Player 1', text: 'I flash [position]' }, { who: 'Player 2', text: 'Yes, Ok or Go' }, { who: 'Player 1', text: 'Flashing!' }]} />
      </Note>
      <Note title="From passive to active">
        <Dialogue lines={[{ who: 'Player 1', text: 'They are contesting long' }, { who: 'Player 2', text: 'Put deep smoke and break Skye dog' }]} />
        <p><B>Passive</B> gives information on what happens around the map: a mental picture of their positions, tendencies and playstyle.</p>
        <p><B>Active</B> delegates one or more actions. Most of the time it reacts to a passive comm, micro or macro, or comes from a pre-round read.</p>
      </Note>
      <Note title="Utility callout"><p>Always call the utility and its position. The answer is <B>always required</B>: &quot;Yes&quot; or &quot;Ok&quot;.</p></Note>
      <Note title="Agent position"><p>Mandatory when defaulting. <B>On attack</B>, identify the sentinel site. <B>On defense</B>, identify the extremity.</p></Note>
      <Note title="Calling a retake" wide>
        <Steps items={['Inventory of abilities', '"3 2 1 GO"', 'Abilities and position']} />
      </Note>
      <Note title="Communication rules" wide>
        <List items={[
          'Be clear, brief and assertive. Never ask or request',
          'Be specific: call agent, utility and location',
          'Use intonation and volume to show what matters',
          "Don't tilt call: your attitude has a great influence on others",
          "Don't make weird distracting noises",
          'No one cares about last round: stop talking about it during pre-round',
        ]} />
      </Note>
    </Notes>
  </Blocks>
    </>
  ),
  keywords: (
    <>
      <Blocks>
    <section>
      <Sub>Meta keywords</Sub>
      <Terms items={META_KEYWORDS} />
    </section>
    <section>
      <Sub>Team keywords</Sub>
      <Terms items={TEAM_KEYWORDS} />
    </section>
    <KeywordQuiz items={[...META_KEYWORDS, ...TEAM_KEYWORDS]} />
  </Blocks>
    </>
  ),
  leading: (
    <>
      <Notes>
    <Note title="Leading is everyone's job" wide>
      <p>Leading needs to be part of every player&apos;s skill set. Players who rely on the IGL to micro them enter auto-pilot mode, a huge handicap.</p>
      <List items={[
        'Have a read? Call it pre-round',
        'Micro-manage your area of the map',
        "Be aware of opponents' playstyle, tempo and routine, and adapt",
        'Anchor or fix must manage their bombsite on retake or fight',
        'Refresh communication every 15 seconds or so',
        "Dead? Job isn't finished, manage 2vX situations",
        "In chaotic situations: don't ask if we can do something, say let's do it",
      ]} />
      <p className="font-semibold text-ink">The most important thing for an IGL is adaptation.</p>
    </Note>
    <Note title="Analyse, decide, adapt" wide>
      <p>Protocols help with decision making but can also make us easy to read. Sometimes throwing the playbook out is what wins the round.</p>
      <Pair>
        <Part title="Slow opponent"><p>Punish the weak part of the default. Play high on the map.</p></Part>
        <Part title="Fast opponent"><p>Play bunker, anti-execute setups. Contest or retake map control.</p></Part>
      </Pair>
    </Note>
  </Notes>
    </>
  ),
  trading: (
    <>
      <Blocks>
    <section>
      <Sub>Active trading: four ways to swing</Sub>
      <div className="grid gap-x-12 gap-y-9 sm:grid-cols-2">
        <Figure title="Wide swing" text="The first player opens the angle wide. It is harder for the opponent to adjust, and easier for a teammate to refrag.">
          <Diagram walls={[[62, 0, 8, 46]]} us={[[30, 62], [40, 82]]} them={[[136, 20]]} moves={['M38 62Q76 62 112 76', 'M48 82H76']} sight={[[[115, 72], [136, 20]], [[80, 79], [136, 20]]]} />
        </Figure>
        <Figure title="Jump swing" text="Great in close corners or against an OP. Strong on low buys: harder to 1-tap with a Sheriff.">
          <Diagram walls={[[62, 0, 8, 38]]} us={[[34, 72]]} them={[[110, 30]]} moves={['M40 70Q62 34 84 68']} sight={[[[86, 70], [110, 30]]]} />
        </Figure>
        <Figure title="Block swing" text="Go as a block, play for fast trades and mayhem. Common in fast executes.">
          <Diagram walls={[[62, 0, 8, 44]]} us={[[32, 58], [32, 72], [32, 86]]} them={[[138, 30]]} moves={['M40 58H96', 'M40 72H96', 'M40 86H96']} sight={[[[100, 58], [138, 30]]]} />
        </Figure>
        <Figure title="Bait swing" text='Jump peek to bait the OP shot, then the second player swings to kill. Always call it: "3 2 1".'>
          <Diagram walls={[[62, 0, 8, 50]]} us={[[36, 60], [36, 82]]} them={[[138, 18]]} moves={['M42 58Q82 50 80 62Q76 70 48 64', 'M42 82H106']} sight={[[[82, 58], [138, 18]], [[110, 80], [138, 18]]]} />
        </Figure>
      </div>
    </section>
    <section>
      <Sub>Reactive trading: wait for them together</Sub>
      <div className="grid gap-x-12 gap-y-9 sm:grid-cols-2">
        <Figure title="Crossfire" text="Two or more players watch the same enemy from different angles.">
          <Diagram walls={[[40, 38, 44, 20]]} us={[[22, 16], [22, 80]]} them={[[134, 48]]} sight={[[[28, 18], [134, 48]], [[28, 78], [134, 48]]]} />
        </Figure>
        <Figure title="Burger, up and down" text="Two players in line on the same angle, the front one crouched. Only if their last agent is not a flasher.">
          <Diagram walls={[[0, 0, 160, 26], [0, 70, 160, 26]]} us={[[24, 48], [42, 48]]} them={[[134, 48]]} sight={[[[48, 48], [128, 48]]]} />
        </Figure>
      </div>
    </section>
    <Notes three>
      <Note title="On contact"><p>&quot;Peek on me&quot;: peek as soon as a teammate has first contact.</p></Note>
      <Note title="Bait setup"><p>Put a teammate in an angle that likely won&apos;t be checked.</p></Note>
      <Note title="Go contact"><p>Do it when you identify a more passive side of the map.</p></Note>
    </Notes>
  </Blocks>
    </>
  ),
  spacing: (
    <>
      <Blocks>
    <div className="grid gap-x-12 gap-y-9 sm:grid-cols-2">
      <Figure title="Too far" text="The first player dies alone. Hold your ground until the spacing is corrected.">
        <Diagram walls={[[88, 0, 8, 46]]} us={[[16, 70], [104, 66]]} them={[[142, 22]]} sight={[[[104, 66], [142, 22]]]} />
      </Figure>
      <Figure title="Close enough to trade" text="The second player is there as soon as the first one is in the fight.">
        <Diagram walls={[[70, 0, 8, 46]]} us={[[82, 80], [104, 66]]} them={[[142, 22]]} sight={[[[104, 66], [142, 22]], [[82, 80], [142, 22]]]} />
      </Figure>
    </div>
    <Notes>
      <Note title="The exception"><p>Sometimes a player has a timing that justifies ignoring the spacing. It stays an exception.</p></Note>
      <Note title="Contacting: guns out">
        <p>Cut the noise, play guns-out and <B>explode on contact</B>. It catches opponents off guard, above all those who rely on reactive utility. It needs good spacing, trading, positioning and angle clearance.</p>
        <p>A team that always plays contact is exploitable, and so is one that never does. Find the right balance.</p>
      </Note>
    </Notes>
  </Blocks>
    </>
  ),
  numerical: (
    <>
      <Notes>
    <Note title="With the man advantage">
      <Alive us={5} them={3} />
      <p>Bigger advantage, safer play. But an advantage is not a free round. Bad positioning, no map control, or enemy win-condition ults can still lose you the round.</p>
      <List items={[
        'In 3v1 or 2v1: limit ability use, focus on aim',
        'After a big fight, keep space and clear gaps',
        'T side: freeze to punish and force mistakes',
        'CT side (deep kill): give up space and hold chokepoint together',
        'CT side: give space and try to go bunker if no scary ults',
      ]} />
    </Note>
    <Note title="With the man disadvantage">
      <Alive us={3} them={5} />
      <p>Bigger disadvantage, bigger risks allowed. Check ults, utility, agents alive and positioning before a risky play.</p>
      <List items={[
        'CT 3v5 or 2v4: if no smoker alive and not ready to flood, save',
        'CT side: stack on a site to fast retake when you have the read',
        'CT side: if forced to play, retake a high zone on the map',
        'T side: play contact most of the time',
        'Even in 4v5 or 3v4 you can still win without hero plays',
      ]} />
    </Note>
  </Notes>
    </>
  ),
  bunker: (
    <>
      <Notes>
    <Note title="Playing bunker late in the round">
      <p>When it&apos;s late on the timer, you should have info on where the enemy will finish and play bunker on reactions. This wins time for rotations and allows the team to flood.</p>
      <List items={[
        'You have the read: play deep site, use utility before they plant',
        "You don't have the read: keep one extremity control, but forbidden death",
      ]} />
    </Note>
    <Note title="Low HP and full HP">
      <List items={[
        'Lowest HP player plays the first lines (first angle on post-plant is a suicide zone)',
        "Exception: in 5v3 or 4v2 the low HP player doesn't go first, especially with support utility",
        'Low HP player always baits for full HP players and plays the first swing',
        'On eco: if the low HP player collected a better weapon, they must give it to the other player',
      ]} />
    </Note>
  </Notes>
    </>
  ),
  pmar: (
    <>
      <blockquote className="title mb-9 max-w-[38ch] text-2xl leading-snug sm:text-[28px]">
    I&apos;d rather have a team doing the wrong call together than the best call separately.
    <p className="mt-3 max-w-read font-sans text-[17px] font-normal leading-relaxed tracking-normal text-soft">Trusting your teammates and doing any action as a block is one of, if not the most, important things in Valorant.</p>
  </blockquote>
  <Notes>
    <Note title="Pre-round, 30 seconds" wide>
      <PreRound parts={[{ label: 'Shotcall', time: '5–8 sec', share: 8 }, { label: 'IGL plan', time: '10 sec', share: 10 }, { label: 'Adjust', time: '10 sec', share: 10 }]} />
      <p>Review: economy, ultimates, routines shown, weaknesses and strengths, tempo, type of play, micro adjustments.</p>
    </Note>
    <Note title="Mid-round, in waves" wide>
      <Waves />
      <p>Rounds are divided into waves: phases where we apply pressure or take space, separated by freeze and map control. The final wave is called a &quot;Tsunami&quot; (retake or execute).</p>
      <p>Every player must be able to mid-round. Teams that rely solely on the IGL are easier to read.</p>
    </Note>
    <Note title="After plant">
      <List items={['Identify how they retake: soft, fast, anchor or bunker', 'Call what you are holding', 'Have someone in charge of breaking utility', 'Call abilities to deny the defuse']} />
    </Note>
    <Note title="Retake and flood">
      <List items={[
        'Retake in waves if opponents have lots of utility',
        'Communicate ability usage and timing',
        'Flood: fast retake, call when you have numbers. Called about 2 seconds after the enemy taps the bomb.',
        'Can happen even before they tap (while still executing)',
      ]} />
    </Note>
  </Notes>
    </>
  ),
  plays: (
    <>
      <Terms items={PLAYS} />
    </>
  ),
  tempo: (
    <>
      <div className="flex flex-col gap-8">
    <Notes three>
      {TEMPOS.map(t => (
        <Note key={t.name} title={t.name}><ProsCons pros={t.pros} cons={t.cons} /></Note>
      ))}
    </Notes>
    <Notes>
      <Note title="Start fast, then stop">
        <p>Starting fast pressures opponents to a breaking point. If you start strong and win early rounds, it&apos;s almost guaranteed to win the half. However, if fast tempo fails, it&apos;s hard to switch to slow.</p>
        <Rounds rounds={['', 'Fast', 'Fast', 'Control', 'Control', '']} />
        <p>Against weird comps, you are obliged to start slow.</p>
      </Note>
      <Note title="Start slow, then explode">
        <p>Starting slowly shows key routines. Makes opponents think every round looks the same. When they&apos;re about to adapt, you do something completely different.</p>
        <Rounds rounds={['Control', 'Control', 'Control', 'Control', 'Control', 'Fast']} />
        <p>For example: five rounds of Fnatic control, then a fast B take.</p>
      </Note>
      <Note title="Against a fast tempo">
        <List items={[
          'Use utility for stall instead of control',
          'Duelists play towards main controls, not aggro peeks',
          "Play retake if you can't stop an early fast execute",
          'Delay info utility at round start (cooldown utility)',
          'Give up mid, focus on bunker site',
        ]} />
      </Note>
      <Note title="Against a slow tempo">
        <List items={[
          'Slow tempo means more space, play higher on the map',
          'Prioritize the first kill, get eco AWP on defense ASAP',
          'Break passive info (turrets, alarm bots, tripwires...)',
          'Deep control of a key area with great positions',
          'Track rotations: lose one key area, retake another',
        ]} />
      </Note>
      <Note title="Defaulting and conditioning" wide>
        <p>Conditioning is using different aspects of the game to make a round look similar to the previous one: tempo, micro, macro and aggro. Show a routine that will condition opponents to adapt, then do something completely different.</p>
      </Note>
    </Notes>
  </div>
    </>
  ),
  mapcontrol: (
    <>
      <Notes>
    <Note title="Control principles" wide>
      <p>Understand how opponents are playing before deciding what to control. Example: a double dive comp on Lotus attack will struggle against a double initiator comp taking A Main. Analyze, then come up with a gameplan. There are solutions to all playstyles.</p>
    </Note>
    <Note title="Strong side and weak side" wide>
      <p>On defense: <B>2 hard anchors, 2 soft anchors, 1 rotation player</B> who creates the overload. It gives a strong side (3 players or more) and a weak side (2 or fewer).</p>
      <Pair>
        <Part title="Strong side, 3 or more"><List items={["Don't show it's your strong side", 'Fight for site', 'Strong setups together']} /></Part>
        <Part title="Weak side, 2 or fewer"><List items={['Good delay utility', 'Play retake if no delay utility', 'Get early info when strong side is pressured', 'Forbidden death']} /></Part>
      </Pair>
    </Note>
    <Note title="Executing a site, and adapting" wide>
      <Pair>
        <Part title="On the sentinel site"><p>2-phase execute. There is always a weak place: the duelist dives in to take space. Identify the setup, identify the weakness, then idea and solution.</p></Part>
        <Part title="Not on the sentinel site"><p>Focus on trade capacity and ability usage. The duelist must always adapt and know which zone is clear.</p></Part>
      </Pair>
    </Note>
  </Notes>
    </>
  ),
  retakes: (
    <>
      <Blocks>
    <Steps items={['Reposition after taking a main', 'Smoker holds back and sets up the retake', 'Call inventory before going in', 'Coordinate timing and abilities before the push']} />
    <Notes>
      <Note title="Finishing on the other site"><p>After taking a main (A main, for example), if you want to finish B, <B>always go back in slow</B>.</p></Note>
      <Note title="Protect the smoker"><p>The smoker never commits first: they are the key element of the retake.</p></Note>
    </Notes>
  </Blocks>
    </>
  ),
  roles: (
    <>
      <Terms items={ROLES} />
    </>
  ),
  economy: (
    <>
      <Notes>
    <Note title="What you earn">
      <Money rows={MONEY} />
    </Note>
    <Note title="What you keep">
      <p>After a loss the bonus grows: <B>$1900, then $2400, then $2900</B>.</p>
      <List items={[
        'Half buy or eco: keep 1300–1600 credits',
        'Buy half shield until you have 3500 credits left after purchase',
        'Support always favors utility kit over a good weapon',
      ]} />
    </Note>
    <Note title="Ultimate economy" wide>
      <p>Three kinds of ultimates, three ways to use them.</p>
      <div className="grid gap-x-8 gap-y-5 sm:grid-cols-3">
        <Part title="Situational, like Cypher"><p>Strong in certain situations. Create those situations.</p></Part>
        <Part title="Forceful, like Breach"><p>Extremely strong, takes space by force. Focus on farming these.</p></Part>
        <Part title="Passive, like Sova"><p>Middle ground. Most powerful with a specific plan.</p></Part>
      </div>
      <List items={[
        'Orb denial: deny orbs vs ecos, deny when enemies are close',
        'Farming: farm on eco, as conditioning, let impactful ult agents get kills',
        'Ultimates come back, rounds don\'t. Stop saving ults for the "perfect" moment',
      ]} />
    </Note>
    <Note title="How to play anti-ecos" wide>
      <Pair>
        <Part title="General"><List items={['Play long range', 'Abuse jump peeks for info', "Use abilities, don't give mains for free in CT side"]} /></Part>
        <Part title="Setup">
          <List items={[
            'Play 4-1 or 3-1-1',
            'Extremity players allow rotation and control when stacked',
            'Use key ability for the site: reveal, knife (large area coverage)',
            "Don't leave too much info and space to the enemy: shoulder peek and jump peek",
          ]} />
        </Part>
        <Part title="Attack"><List items={['95% of the time do not play contact', "Don't take neutral zones (Short on Ascent or Haven) without ability"]} /></Part>
        <Part title="Defense"><List items={['Favor retreating into bunker setups', 'Avoid hero moves', "Don't hesitate to use ults in critical situations"]} /></Part>
      </Pair>
    </Note>
  </Notes>
    </>
  ),
  philosophy: (
    <>
      <Notes>
    <Note title="There is no perfect team">
      <p>All practices have goals. Practice is good if we achieve those goals, regardless of the result. A results-oriented team on every type of practice will struggle to improve.</p>
      <List items={['Fundamentals', 'Identity', 'Meta strategy', 'Playbook depth']} />
    </Note>
    <Note title="Pyramid of success">
      <ol className="flex flex-col items-center gap-1.5 pt-1">
        {PYRAMID.map((level, i) => (
          <li key={level} style={{ width: `${56 + i * 11}%` }} className="rounded-chip bg-raised px-3 py-2.5 text-center text-[15px] font-semibold leading-tight text-ink">{level}</li>
        ))}
      </ol>
    </Note>
  </Notes>
    </>
  ),
};

export default function FundamentalsPage() {
  return (
    <main id="content">
      <header className="page pb-7 pt-8 sm:pb-11 sm:pt-10">
        <h1 className="title text-4xl sm:text-5xl">Fundamentals</h1>
        <p className="mt-3 max-w-read text-[17px] text-soft">How we communicate, trade, spend and take space. {FUNDAMENTALS.length} short topics, by Eden1.</p>
      </header>

      <TopicReader topics={TOPICS} />
    </main>
  );
}
