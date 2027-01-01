export default function PlayerPicker({ players, profile, myId, onChange }) {
  // Each name appears once. Keep the IDs separate so games from different people never mix.
  const groups = new Map();
  for (const player of players) {
    const name = player.name.trim().toLowerCase();
    if (!groups.has(name)) groups.set(name, []);
    groups.get(name).push(player);
  }
  const names = [...groups.keys()].sort((a, b) => a.localeCompare(b));
  const selectedName = profile?.name.trim().toLowerCase() || '';
  const profiles = groups.get(selectedName) || [];

  function chooseName(name) {
    const matches = groups.get(name);
    const mine = matches.find((p) => p.playerid === myId);
    onChange((mine || matches[0]).playerid);
  }

  return (
    <div className="mode-row">
      <label className="mode-row">
        PLAYER
        <select
          aria-label="Player"
          className="player-select"
          value={selectedName}
          onChange={(event) => chooseName(event.target.value)}
        >
          <option value="" disabled>
            Choose a player
          </option>
          {names.map((name) => (
            <option key={name} value={name}>
              {groups.get(name)[0].name}
            </option>
          ))}
        </select>
      </label>
      {profiles.length > 1 && (
        <label className="mode-row">
          PROFILE
          <select
            aria-label="Profile"
            className="player-select profile-select"
            value={profile.playerid}
            onChange={(event) => onChange(event.target.value)}
          >
            {profiles.map((p, index) => (
              <option key={p.playerid} value={p.playerid}>
                {p.playerid === myId ? 'You' : '#' + (index + 1)} · {p.gameDate}
              </option>
            ))}
          </select>
        </label>
      )}
    </div>
  );
}
