import { useEffect, useState } from "react";
import { Button, Card, Heading, Icon, Range, type IconName } from "./ui";

type Profession = "Lekár" | "Hasič" | "Zdravotník" | "Vodič";
type ZoneId = "A" | "B" | "C";
type Volunteer = {
  id: number;
  name: string;
  profession: Profession;
  distance: number;
  tone: string;
  gender: "m" | "f";
};
const volunteers: Volunteer[] = [
  { id: 1, name: "Martin Kováč", profession: "Lekár", distance: 1.2, tone: "sage", gender: "m" },
  { id: 2, name: "Ján Novák", profession: "Hasič", distance: 0.8, tone: "sand", gender: "m" },
  {
    id: 3,
    name: "Katarína Horváthová",
    profession: "Zdravotník",
    distance: 0.6,
    tone: "lavender",
    gender: "f",
  },
  { id: 4, name: "Peter Sabo", profession: "Lekár", distance: 1.5, tone: "blue", gender: "m" },
  { id: 6, name: "Lukáš Tóth", profession: "Vodič", distance: 1.4, tone: "sand", gender: "m" },
  {
    id: 10,
    name: "Andrej Polák",
    profession: "Lekár",
    distance: 1.9,
    tone: "lavender",
    gender: "m",
  },
  { id: 11, name: "Lucia Benková", profession: "Lekár", distance: 3.5, tone: "rose", gender: "f" },
  { id: 12, name: "Marek Urban", profession: "Hasič", distance: 1.3, tone: "sage", gender: "m" },
  { id: 13, name: "Silvia Králová", profession: "Hasič", distance: 1.9, tone: "blue", gender: "f" },
  {
    id: 14,
    name: "Veronika Hudecová",
    profession: "Zdravotník",
    distance: 1.7,
    tone: "rose",
    gender: "f",
  },
  { id: 15, name: "Roman Bartoš", profession: "Vodič", distance: 1.8, tone: "sage", gender: "m" },
];
const professions: Record<Profession, IconName> = {
  Lekár: "cross",
  Hasič: "fire",
  Zdravotník: "heart",
  Vodič: "car",
};
type ZoneMember = Pick<Volunteer, "name" | "profession" | "tone" | "gender"> & {
  id?: number;
};
type Dropout = { member: ZoneMember; zoneId: ZoneId };
type RoleTarget = { zoneId: ZoneId; profession: Profession };
type Toast = { type: "assigned"; zoneId: ZoneId; volunteerName: string } | { type: "full" } | null;
const zoneConfigs: Record<
  ZoneId,
  {
    titleSk: string;
    titleEn: string;
    locationSk: string;
    locationEn: string;
    requirements: Partial<Record<Profession, number>>;
    initialMembers: ZoneMember[];
  }
> = {
  A: {
    titleSk: "Zdravotná pomoc",
    titleEn: "Medical assistance",
    locationSk: "Staré Mesto",
    locationEn: "Old Town",
    requirements: { Lekár: 2, Zdravotník: 1 },
    initialMembers: [
      { name: "Eva Malá", profession: "Zdravotník", tone: "sage", gender: "f" },
      { name: "Ivan Petrov", profession: "Lekár", tone: "sand", gender: "m" },
    ],
  },
  B: {
    titleSk: "Evakuácia",
    titleEn: "Evacuation",
    locationSk: "Centrum",
    locationEn: "City centre",
    requirements: { Hasič: 2, Vodič: 1 },
    initialMembers: [
      { name: "Zuzana Vargová", profession: "Hasič", tone: "rose", gender: "f" },
      { name: "Michaela Šimková", profession: "Vodič", tone: "sage", gender: "f" },
    ],
  },
  C: {
    titleSk: "Zásobovanie",
    titleEn: "Supplies",
    locationSk: "Nábrežie",
    locationEn: "Riverfront",
    requirements: { Vodič: 1, Zdravotník: 1 },
    initialMembers: [{ name: "Tomáš Baláž", profession: "Vodič", tone: "lavender", gender: "m" }],
  },
};
const zoneIds: ZoneId[] = ["A", "B", "C"];
const emptyAssignments = (): Record<ZoneId, Volunteer[]> => ({ A: [], B: [], C: [] });
const initials = (name: string) =>
  name
    .split(" ")
    .map((n) => n[0])
    .join("");
function Avatar({
  name,
  tone = "sage",
  small = false,
}: {
  name: string;
  tone?: string;
  small?: boolean;
}) {
  return (
    <span className={`avatar ${tone} ${small ? "avatar--small" : ""}`} title={name}>
      {initials(name)}
    </span>
  );
}

export default function App() {
  const [screen, setScreen] = useState<"list" | "filter" | "map" | "replacement" | "zoneChoice">(
    "list",
  );
  const [profession, setProfession] = useState<Profession | null>(null);
  const [distance, setDistance] = useState(5);
  const [draftProfession, setDraftProfession] = useState<Profession | null>(null);
  const [draftDistance, setDraftDistance] = useState(5);
  const [assignments, setAssignments] = useState<Record<ZoneId, Volunteer[]>>(emptyAssignments());
  const [pendingVolunteer, setPendingVolunteer] = useState<Volunteer | null>(null);
  const [dropout, setDropout] = useState<Dropout | null>(null);
  const [roleTarget, setRoleTarget] = useState<RoleTarget | null>(null);
  const [dropoutOccurred, setDropoutOccurred] = useState(false);
  const [toast, setToast] = useState<Toast>(null);
  const [selectedZone, setSelectedZone] = useState<ZoneId>("A");
  const [zoom, setZoom] = useState(1);
  const [language, setLanguage] = useState<"sk" | "en">("sk");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const tx = (sk: string, en: string) => (language === "sk" ? sk : en);
  const professionLabel = (value: Profession) =>
    language === "sk"
      ? value
      : (
          {
            Lekár: "Doctor",
            Hasič: "Firefighter",
            Zdravotník: "Paramedic",
            Vodič: "Driver",
          } as const
        )[value];
  const zoneTitle = (zoneId: ZoneId) =>
    language === "sk" ? zoneConfigs[zoneId].titleSk : zoneConfigs[zoneId].titleEn;
  const zoneLocation = (zoneId: ZoneId) =>
    language === "sk" ? zoneConfigs[zoneId].locationSk : zoneConfigs[zoneId].locationEn;
  const distanceLabel = (value: number) =>
    `${value.toLocaleString(language === "sk" ? "sk-SK" : "en-US")} km`;
  const filtered = profession !== null || distance < 5;
  const listedVolunteers = volunteers;
  const assignedZone = (v: Volunteer) =>
    zoneIds.find((zoneId) =>
      assignments[zoneId].some((member) => member.id === v.id && dropout?.member.id !== member.id),
    );
  const isAssigned = (v: Volunteer) => Boolean(assignedZone(v));
  const isUnavailable = (v: Volunteer) => dropout?.member.id === v.id;
  const free = listedVolunteers.filter((v) => !isAssigned(v) && !isUnavailable(v));
  const visible =
    screen === "replacement"
      ? free
          .filter((v) => v.profession === roleTarget?.profession)
          .sort((a, b) => a.distance - b.distance)
      : listedVolunteers.filter(
          (v) => (!profession || v.profession === profession) && v.distance <= distance,
        );
  const zoneMembers = (zoneId: ZoneId): ZoneMember[] => [
    ...zoneConfigs[zoneId].initialMembers.filter(
      (member) => !(dropout?.zoneId === zoneId && dropout.member.name === member.name),
    ),
    ...assignments[zoneId].filter(
      (member) => !(dropout?.zoneId === zoneId && dropout.member.id === member.id),
    ),
  ];
  const zoneCapacity = (zoneId: ZoneId) =>
    Object.values(zoneConfigs[zoneId].requirements).reduce((sum, count) => sum + count, 0);
  const zoneCount = (zoneId: ZoneId) => zoneMembers(zoneId).length;
  const roleCount = (zoneId: ZoneId, profession: Profession) =>
    zoneMembers(zoneId).filter((member) => member.profession === profession).length;
  const zoneAvailability = (zoneId: ZoneId, profession: Profession) => {
    if (zoneCount(zoneId) >= zoneCapacity(zoneId)) {
      return { available: false, reason: tx("Plne obsadená", "Fully occupied") };
    }
    const required = zoneConfigs[zoneId].requirements[profession] ?? 0;
    if (required === 0 || roleCount(zoneId, profession) >= required) {
      return {
        available: false,
        reason: `${tx("Nepotrebuje", "Does not need")} ${professionLabel(profession)}`,
      };
    }
    return { available: true, reason: tx("Voľné miesto", "Open position") };
  };
  const needsReplacement =
    dropout &&
    roleCount(dropout.zoneId, dropout.member.profession) <
      (zoneConfigs[dropout.zoneId].requirements[dropout.member.profession] ?? 0);
  const isDropoutTarget =
    Boolean(dropout) &&
    roleTarget?.zoneId === dropout?.zoneId &&
    roleTarget?.profession === dropout?.member.profession;
  const hasCompletedFirstAssignment = zoneIds.some((zoneId) => assignments[zoneId].length > 0);

  useEffect(() => {
    if (!hasCompletedFirstAssignment || dropoutOccurred) return;
    const timer = setTimeout(() => {
      const candidates = zoneIds.flatMap((zoneId) =>
        zoneMembers(zoneId).map((member) => ({ member, zoneId })),
      );
      setDropout(candidates[Math.floor(Math.random() * candidates.length)]);
      setDropoutOccurred(true);
      setToast(null);
    }, 5000);
    return () => clearTimeout(timer);
  }, [hasCompletedFirstAssignment, dropoutOccurred]);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);
  const openFilter = () => {
    setDraftProfession(profession);
    setDraftDistance(distance);
    setScreen("filter");
  };
  const openRoleSelection = (zoneId: ZoneId, profession: Profession) => {
    setRoleTarget({ zoneId, profession });
    setSelectedZone(zoneId);
    setScreen("replacement");
  };
  const assign = (v: Volunteer) => {
    if (screen === "replacement") {
      if (!roleTarget || !zoneAvailability(roleTarget.zoneId, v.profession).available) {
        setToast({ type: "full" });
        return;
      }
      assignToZone(v, roleTarget.zoneId);
      return;
    }
    setPendingVolunteer(v);
    setScreen("zoneChoice");
  };
  const assignToZone = (v: Volunteer, zoneId: ZoneId) => {
    if (!zoneAvailability(zoneId, v.profession).available) return;
    setAssignments((current) => ({
      ...current,
      [zoneId]: [...current[zoneId], v],
    }));
    setPendingVolunteer(null);
    setRoleTarget(null);
    setSelectedZone(zoneId);
    setToast({ type: "assigned", zoneId, volunteerName: v.name });
    setScreen("map");
  };
  return (
    <div className="prototype-stage">
      <main className="mobile-app">
        <div className="incident-bar">
          <div className="app-logo mobile-logo" role="img" aria-label="spolu">
            <span className="app-logo-mark">
              <Icon name="heart" size={16} />
            </span>
            <span className="app-logo-text">spolu.</span>
          </div>
          <span>
            <Icon name="wave" size={15} /> {tx("Povodeň", "Flood")} · Bratislava
          </span>
          <span className="live">
            <i /> {tx("Naživo", "Live")}
          </span>
        </div>
        <header className="app-header">
          <div className="title-row">
            {(screen === "filter" || screen === "replacement" || screen === "zoneChoice") && (
              <Button
                variant="icon"
                aria-label="Späť"
                onClick={() =>
                  setScreen(screen === "filter" || screen === "zoneChoice" ? "list" : "map")
                }
              >
                <Icon name="arrow" />
              </Button>
            )}
            <Heading>
              {screen === "filter"
                ? tx("Filter", "Filter")
                : screen === "map"
                  ? tx("Mapa", "Map")
                  : screen === "replacement"
                    ? isDropoutTarget
                      ? tx("Výber náhrady", "Choose replacement")
                      : tx("Výber dobrovoľníka", "Choose volunteer")
                    : screen === "zoneChoice"
                      ? tx("Výber zóny", "Choose zone")
                      : tx("Dobrovoľníci", "Volunteers")}
            </Heading>
            {(screen === "list" || screen === "map") && (
              <Button
                variant="icon"
                aria-label="Nastavenia"
                onClick={() => setSettingsOpen(true)}
              >
                <Icon name="settings" size={21} />
              </Button>
            )}
            {screen === "filter" && (
              <Button
                variant="ghost"
                className="reset-filter"
                onClick={() => {
                  setDraftProfession(null);
                  setDraftDistance(5);
                }}
              >
                {tx("Zrušiť filtre", "Reset filters")}
              </Button>
            )}
          </div>
          <div className="header-description">
            {screen === "filter"
              ? tx(
                  "Nájdite správnych ľudí na správnom mieste.",
                  "Find the right people for the right place.",
                )
              : screen === "map"
                ? tx("Aktuálny prehľad tímov v teréne.", "Current overview of teams in the field.")
                : screen === "replacement"
                  ? `${tx("Voľní dobrovoľníci pre profesiu", "Free volunteers for role")} ${roleTarget ? professionLabel(roleTarget.profession) : ""}.`
                  : screen === "zoneChoice"
                    ? `${tx("Vyberte vhodnú zónu pre profesiu", "Choose a suitable zone for")} ${pendingVolunteer ? professionLabel(pendingVolunteer.profession) : ""}.`
                    : tx(
                        "Ľudia pripravení pomôcť vo vašom okolí.",
                        "People ready to help near you.",
                      )}
          </div>
        </header>

        {screen === "filter" ? (
          <>
            <div className="filter-body">
              <div className="field-label">
                {tx("Profesia", "Profession")}{" "}
                <span>{tx("Vyberte jednu možnosť", "Choose one option")}</span>
              </div>
              <div className="profession-grid">
                {(Object.keys(professions) as Profession[]).map((p) => (
                  <Button
                    key={p}
                    variant="secondary"
                    className={`profession-option ${draftProfession === p ? "selected" : ""}`}
                    onClick={() => setDraftProfession(draftProfession === p ? null : p)}
                    aria-pressed={draftProfession === p}
                  >
                    <Icon name={professions[p]} />
                    {professionLabel(p)}
                    {draftProfession === p && <Icon name="check" size={16} />}
                  </Button>
                ))}
              </div>
              <div className="distance-heading">
                <span className="field-label">
                  {tx("Maximálna vzdialenosť", "Maximum distance")}
                </span>
                <span className="distance-value">
                  {tx("do", "up to")} {distanceLabel(draftDistance)}
                </span>
              </div>
              <Range
                aria-label={tx(
                  "Maximálna vzdialenosť v kilometroch",
                  "Maximum distance in kilometres",
                )}
                min={1}
                max={5}
                step={1}
                value={draftDistance}
                onChange={(e) => setDraftDistance(Number(e.target.value))}
              />
              <div className="range-labels">
                <span>1 km</span>
                <span>2 km</span>
                <span>3 km</span>
                <span>4 km</span>
                <span>5 km</span>
              </div>
              <Card className="filter-info">
                <span className="info-icon">
                  <Icon name="users" />
                </span>
                <div>
                  <strong>
                    {
                      free.filter(
                        (v) =>
                          (!draftProfession || v.profession === draftProfession) &&
                          v.distance <= draftDistance,
                      ).length
                    }{" "}
                    {tx("dostupní dobrovoľníci", "available volunteers")}
                  </strong>
                  <p>
                    {tx(
                      "Zobrazíme iba voľných dobrovoľníkov, ktorí spĺňajú vaše kritériá.",
                      "Only free volunteers matching your criteria will be shown.",
                    )}
                  </p>
                </div>
              </Card>
            </div>
            <div className="filter-footer">
              <Button
                onClick={() => {
                  setProfession(draftProfession);
                  setDistance(draftDistance);
                  setScreen("list");
                }}
              >
                {tx("Použiť", "Apply")} <Icon name="check" size={18} />
              </Button>
            </div>
          </>
        ) : screen === "map" ? (
          <div className="map-workspace">
            {needsReplacement && dropout && (
              <button
                type="button"
                className="dropout-banner"
                aria-live="assertive"
                onClick={() => openRoleSelection(dropout.zoneId, dropout.member.profession)}
              >
                <span className="alert-icon">
                  <Icon name="bell" />
                </span>
                <div>
                  <strong>
                    {language === "sk"
                      ? `${dropout.member.name} sa odhlásil${dropout.member.gender === "f" ? "a" : ""}`
                      : `${dropout.member.name} signed out`}
                  </strong>
                  <p>
                    {language === "sk"
                      ? `V Zóne ${dropout.zoneId} chýba profesia ${professionLabel(dropout.member.profession)}.`
                      : `Zone ${dropout.zoneId} is missing a ${professionLabel(dropout.member.profession)}.`}
                  </p>
                  <span className="dropout-action">
                    {tx("Priradiť náhradu", "Assign replacement")} <Icon name="chevron" size={15} />
                  </span>
                </div>
              </button>
            )}
            <div className={`map-area ${needsReplacement ? "map-area--alert" : ""}`}>
              <div className={`map-drawing zoom-${zoom}`}>
                <svg
                  className="street-map"
                  viewBox="0 0 390 450"
                  preserveAspectRatio="xMidYMid slice"
                  aria-label={tx(
                    "Schematická mapa zón v Bratislave",
                    "Schematic map of zones in Bratislava",
                  )}
                  role="img"
                >
                  <rect width="390" height="450" fill="#f0f1ec" />
                  <g fill="#e5e8df" stroke="#dce0d5">
                    <path d="M12 14h90v58H12zM123 12h85v60h-85zM230 14h143v58H230zM15 94h79v81H15zM115 95h93v80h-93zM230 95h73v81h-73zM325 95h50v81h-50zM12 198h80v68H12zM115 197h94v69h-94zM231 198h72v68h-72zM326 198h55v68h-55zM12 291h81v55H12zM115 291h92v64h-92zM230 291h73v66h-73zM326 291h50v60h-50z" />
                  </g>
                  <path
                    d="M-30 391C100 298 147 453 258 386S368 358 430 401"
                    stroke="#c3dbe0"
                    strokeWidth="61"
                    fill="none"
                  />
                  <g stroke="white" strokeWidth="10" fill="none">
                    <path d="M103 0v356M219 0v386M315 0v360M0 84h390M0 187h390M0 279h390M0 357h390" />
                  </g>
                  <path
                    d="M24 83h170v111H24Z"
                    fill="#8da998"
                    fillOpacity=".12"
                    stroke="#8da998"
                    strokeDasharray="5 4"
                  />
                  <path
                    d="M233 108h145v126H233Z"
                    fill="#aab4c8"
                    fillOpacity=".12"
                    stroke="#aab4c8"
                    strokeDasharray="5 4"
                  />
                  <path
                    d="M123 257h168v108H123Z"
                    fill="#b5a78c"
                    fillOpacity=".13"
                    stroke="#b5a78c"
                    strokeDasharray="5 4"
                  />
                  <g fill="#565c55" fontFamily="Inter, sans-serif" fontSize="9">
                    <text x="124" y="78">
                      Špitálska
                    </text>
                    <text x="20" y="181">
                      Dunajská
                    </text>
                    <text x="235" y="272">
                      Dostojevského rad
                    </text>
                    <text x="27" y="39" letterSpacing="2">
                      STARÉ MESTO
                    </text>
                    <text x="300" y="406" fill="#476b73" fontSize="12">
                      Dunaj
                    </text>
                  </g>
                </svg>
                <ul className="visually-hidden">
                  {zoneIds.map((zoneId) => (
                    <li key={zoneId}>
                      Zóna {zoneId}: {zoneCount(zoneId)}/{zoneCapacity(zoneId)}
                    </li>
                  ))}
                </ul>
                <Zone
                  id="A"
                  count={`${zoneCount("A")}/3`}
                  label={tx("Zóna", "Zone")}
                  replaceLabel={tx("Priradiť náhradu", "Assign replacement")}
                  selected={selectedZone === "A"}
                  onClick={() => setSelectedZone("A")}
                  names={zoneMembers("A").map((member) => member.name)}
                  empty={Boolean(needsReplacement && dropout?.zoneId === "A")}
                  onReplace={() =>
                    dropout && openRoleSelection(dropout.zoneId, dropout.member.profession)
                  }
                />
                <Zone
                  id="B"
                  count={`${zoneCount("B")}/3`}
                  label={tx("Zóna", "Zone")}
                  replaceLabel={tx("Priradiť náhradu", "Assign replacement")}
                  selected={selectedZone === "B"}
                  onClick={() => setSelectedZone("B")}
                  names={zoneMembers("B").map((member) => member.name)}
                  empty={Boolean(needsReplacement && dropout?.zoneId === "B")}
                  onReplace={() =>
                    dropout && openRoleSelection(dropout.zoneId, dropout.member.profession)
                  }
                />
                <Zone
                  id="C"
                  count={`${zoneCount("C")}/2`}
                  label={tx("Zóna", "Zone")}
                  replaceLabel={tx("Priradiť náhradu", "Assign replacement")}
                  selected={selectedZone === "C"}
                  onClick={() => setSelectedZone("C")}
                  names={zoneMembers("C").map((member) => member.name)}
                  empty={Boolean(needsReplacement && dropout?.zoneId === "C")}
                  onReplace={() =>
                    dropout && openRoleSelection(dropout.zoneId, dropout.member.profession)
                  }
                />
              </div>
              <span className="map-key">
                <i /> {tx("Operačné zóny", "Operational zones")}
              </span>
              <div className="map-controls">
                <Button
                  variant="icon"
                  aria-label="Priblížiť mapu"
                  onClick={() => setZoom(2)}
                >
                  <Icon name="plus" size={18} />
                </Button>
                <Button
                  variant="icon"
                  aria-label="Vycentrovať mapu"
                  onClick={() => setZoom(1)}
                >
                  <Icon name="locate" size={18} />
                </Button>
              </div>
            </div>
            <div className="zone-detail">
              <div className="zone-detail-heading">
                <span className="zone-letter">{selectedZone}</span>
                <div>
                  <strong>
                    {tx("Zóna", "Zone")} {selectedZone}
                  </strong>
                  <p>
                    {zoneTitle(selectedZone)} · {zoneLocation(selectedZone)}
                  </p>
                </div>
                <span
                  className={`occupancy ${zoneCount(selectedZone) === zoneCapacity(selectedZone) ? "complete" : ""}`}
                >
                  {zoneCount(selectedZone)}/{zoneCapacity(selectedZone)}
                </span>
              </div>
              <div className="detail-divider" />
              <div className="team-heading">
                <span>{tx("PRIRADENÝ TÍM", "ASSIGNED TEAM")}</span>
                <span>
                  {zoneCount(selectedZone) === zoneCapacity(selectedZone)
                    ? tx("Plne obsadená", "Fully occupied")
                    : tx("Voľné miesto", "Open position")}
                </span>
              </div>
              <div className="role-list">
                {(
                  Object.entries(zoneConfigs[selectedZone].requirements) as [Profession, number][]
                ).map(([role, required]) => {
                  const members = zoneMembers(selectedZone).filter(
                    (member) => member.profession === role,
                  );
                  const missing = required - members.length;
                  return (
                    <div className="role-row" key={role}>
                      <span className="role-icon">
                        <Icon name={professions[role]} size={15} />
                      </span>
                      <div className="role-copy">
                        <strong>
                          {professionLabel(role)}{" "}
                          <span>
                            {members.length}/{required}
                            {missing > 0 && (
                              <>
                                {" · "}
                                {tx("chýba", "missing")} {missing}
                              </>
                            )}
                          </span>
                        </strong>
                        {members.length > 0 && (
                          <p>{members.map((member) => member.name.split(" ")[0]).join(", ")}</p>
                        )}
                      </div>
                      {missing > 0 && (
                        <Button
                          variant="ghost"
                          className="role-add"
                          onClick={() => openRoleSelection(selectedZone, role)}
                          aria-label={tx(
                            `Priradiť profesiu ${professionLabel(role)} do Zóny ${selectedZone}`,
                            `Assign ${professionLabel(role)} to Zone ${selectedZone}`,
                          )}
                        >
                          {tx("Priradiť", "Assign")}
                        </Button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : screen === "zoneChoice" && pendingVolunteer ? (
          <div className="zone-choice-body">
            <Card className="selected-volunteer">
              <Avatar name={pendingVolunteer.name} tone={pendingVolunteer.tone} />
              <div>
                <strong>{pendingVolunteer.name}</strong>
                <span>
                  <Icon name={professions[pendingVolunteer.profession]} size={13} />
                  {pendingVolunteer.profession}
                </span>
              </div>
              <span className="status-tag">
                <i /> {tx("Voľný", "Free")}
              </span>
            </Card>
            <div className="section-label">
              <span>{tx("DOSTUPNOSŤ V ZÓNACH", "ZONE AVAILABILITY")}</span>
              <span>{tx("Vyberte jednu", "Choose one")}</span>
            </div>
            <div className="zone-choice-list">
              {zoneIds.map((zoneId) => {
                const availability = zoneAvailability(zoneId, pendingVolunteer.profession);
                return (
                  <Card
                    className={`zone-choice-card ${availability.available ? "" : "zone-choice-card--disabled"}`}
                    key={zoneId}
                  >
                    <div className="zone-choice-heading">
                      <span className="zone-letter">{zoneId}</span>
                      <div>
                        <strong>
                          {tx("Zóna", "Zone")} {zoneId}
                        </strong>
                        <p>
                          {zoneTitle(zoneId)} · {zoneLocation(zoneId)}
                        </p>
                      </div>
                      <span className="occupancy">
                        {zoneCount(zoneId)}/{zoneCapacity(zoneId)}
                      </span>
                    </div>
                    <div className="zone-requirements">
                      {(
                        Object.entries(zoneConfigs[zoneId].requirements) as [Profession, number][]
                      ).map(([role, required]) => (
                        <span key={role}>
                          {professionLabel(role)} {roleCount(zoneId, role)}/{required}
                        </span>
                      ))}
                    </div>
                    <Button
                      variant={availability.available ? "primary" : "secondary"}
                      disabled={!availability.available}
                      onClick={() => assignToZone(pendingVolunteer, zoneId)}
                    >
                      {availability.available
                        ? tx("Vybrať zónu", "Choose zone")
                        : availability.reason}
                    </Button>
                  </Card>
                );
              })}
            </div>
          </div>
        ) : (
          <div className={`volunteer-workspace ${screen === "list" ? "volunteer-workspace--overview" : ""}`}>
            <div className="volunteer-column">
              {screen === "replacement" ? (
              <div className="replacement-context">
                <span className="zone-letter">{roleTarget?.zoneId}</span>
                <div>
                  <strong>
                    {tx("Zóna", "Zone")} {roleTarget?.zoneId}{" "}
                    <span>
                      {roleTarget ? zoneCount(roleTarget.zoneId) : 0}/
                      {roleTarget ? zoneCapacity(roleTarget.zoneId) : 0}
                    </span>
                  </strong>
                  <p>
                    {isDropoutTarget
                      ? `${tx("Hľadáme náhradu za", "Looking for a replacement for")} ${dropout?.member.name}`
                      : tx("Vyberte voľného dobrovoľníka", "Choose a free volunteer")}
                  </p>
                </div>
                <span className="tag">
                  {roleTarget ? professionLabel(roleTarget.profession) : ""}
                </span>
              </div>
              ) : (
              <div className="list-toolbar">
                <Button
                  variant="secondary"
                  className={`list-chip ${!filtered ? "selected" : ""}`}
                  onClick={() => {
                    setProfession(null);
                    setDistance(5);
                  }}
                >
                  {tx("Všetci", "All")} <span>{free.length}</span>
                </Button>
                <Button
                  variant="secondary"
                  className={`list-chip ${distance === 2 && !profession ? "selected" : ""}`}
                  onClick={() => {
                    setDistance(2);
                    setProfession(null);
                  }}
                >
                  <Icon name="pin" size={14} /> {tx("Do 2 km", "Within 2 km")}
                </Button>
                <Button
                  variant="icon"
                  className="toolbar-sliders"
                  onClick={openFilter}
                  aria-label="Otvoriť filter"
                >
                  <Icon name="sliders" size={18} />
                </Button>
              </div>
              )}
              {filtered && screen === "list" && (
              <div className="active-filters">
                <span>
                  {profession
                    ? professionLabel(profession)
                    : tx("Všetky profesie", "All professions")}{" "}
                  · {tx("do", "up to")} {distanceLabel(distance)}
                </span>
                <Button
                  variant="ghost"
                  onClick={() => {
                    setProfession(null);
                    setDistance(5);
                  }}
                  aria-label="Zrušiť filtre"
                >
                  <Icon name="close" size={14} />
                </Button>
              </div>
              )}
              <div className="list-section">
              <div className="section-label">
                <span>
                  {screen === "replacement"
                    ? tx("VHODNÍ DOBROVOĽNÍCI", "SUITABLE VOLUNTEERS")
                    : tx("DOSTUPNÍ DOBROVOĽNÍCI", "AVAILABLE VOLUNTEERS")}
                </span>
                <span>
                  {visible.length}{" "}
                  {language === "sk"
                    ? visible.length === 1
                      ? "osoba"
                      : visible.length < 5
                        ? "osoby"
                        : "osôb"
                    : visible.length === 1
                      ? "person"
                      : "people"}
                </span>
              </div>
              <div className="volunteer-list">
                {visible.map((v, i) => (
                  <Card
                    className={`volunteer-card ${v.id === 2 ? "volunteer-card--selected-layout" : ""}`}
                    key={v.id}
                  >
                    <div className="volunteer-main">
                      <Avatar name={v.name} tone={v.tone} />
                      <div className="volunteer-info">
                        <strong className={v.id === 6 ? "volunteer-name--lukas" : undefined}>
                          {v.name}
                        </strong>
                        <span>
                          <Icon name={professions[v.profession]} size={13} />
                          {professionLabel(v.profession)}
                        </span>
                      </div>
                      <span className="status-tag">
                        <i />
                        {isUnavailable(v)
                          ? tx("Nedostupný", "Unavailable")
                          : isAssigned(v)
                            ? `${tx("Priradený", "Assigned")} · ${tx("Zóna", "Zone")} ${assignedZone(v)}`
                            : tx("Voľný", "Free")}
                      </span>
                    </div>
                    <div className="volunteer-bottom">
                      <span className="distance">
                        <Icon name="pin" size={14} />
                        {distanceLabel(v.distance)}
                        <span className="distance-note">{tx("od vás", "from you")}</span>
                      </span>
                      {screen === "replacement" && i === 0 && (
                        <span className="recommended">{tx("Odporúčané", "Recommended")}</span>
                      )}
                      {!isUnavailable(v) && (
                        <Button
                          className={`assign-button ${v.id === 6 ? "assign-button--lukas" : ""}`}
                          onClick={() => assign(v)}
                          disabled={isAssigned(v)}
                        >
                          {isAssigned(v) ? (
                            tx("Priradený", "Assigned")
                          ) : (
                            <>
                              {tx("Priradiť", "Assign")} <Icon name="plus" size={14} />
                            </>
                          )}
                        </Button>
                      )}
                    </div>
                  </Card>
                ))}
              </div>
              {visible.length === 0 && (
                <Card className="empty-state">
                  <Icon name="search" size={28} />
                  <strong>{tx("Nenašli sa žiadni dobrovoľníci", "No volunteers found")}</strong>
                  <p>
                    {tx(
                      "Skúste zväčšiť vzdialenosť alebo zmeniť profesiu.",
                      "Try increasing the distance or changing the profession.",
                    )}
                  </p>
                  <Button variant="secondary" onClick={openFilter}>
                    {tx("Upraviť filter", "Edit filter")}
                  </Button>
                </Card>
              )}
              <div className="list-end">
                <span className="live-dot" />{" "}
                {tx("Údaje sa priebežne aktualizujú", "Data updates continuously")}
              </div>
              </div>
            </div>
            {screen === "list" && (
              <aside className="desktop-map-overview" aria-label={tx("Prehľad mapy", "Map overview")}>
                <div className="desktop-map-heading">
                  <div>
                    <strong>{tx("Operačné zóny", "Operational zones")}</strong>
                    <span>{tx("Bratislava · aktuálny stav", "Bratislava · current status")}</span>
                  </div>
                  <Button variant="secondary" onClick={() => setScreen("map")}>
                    {tx("Otvoriť mapu", "Open map")} <Icon name="chevron" size={14} />
                  </Button>
                </div>
                <div className="desktop-map-canvas">
                  <svg viewBox="0 0 600 520" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
                    <rect width="600" height="520" fill="#f0f1ec" />
                    <g fill="#e5e8df" stroke="#dce0d5">
                      <path d="M15 18h140v78H15zM185 18h130v78H185zM345 18h235v78H345zM15 128h140v105H15zM185 128h130v105H185zM345 128h235v105H345zM15 266h140v90H15zM185 266h130v90H185zM345 266h235v90H345z" />
                    </g>
                    <path
                      d="M-40 455C125 345 245 545 410 430S555 420 650 470"
                      stroke="#c3dbe0"
                      strokeWidth="78"
                      fill="none"
                    />
                    <g stroke="white" strokeWidth="13" fill="none">
                      <path d="M170 0v430M330 0v455M0 111h600M0 249h600M0 374h600" />
                    </g>
                  </svg>
                  <ul className="visually-hidden">
                    {zoneIds.map((zoneId) => (
                      <li key={zoneId}>
                        Zóna {zoneId}: {zoneCount(zoneId)}/{zoneCapacity(zoneId)}
                      </li>
                    ))}
                  </ul>
                  {zoneIds.map((zoneId) => (
                    <Zone
                      key={zoneId}
                      id={zoneId}
                      count={`${zoneCount(zoneId)}/${zoneCapacity(zoneId)}`}
                      label={tx("Zóna", "Zone")}
                      replaceLabel={tx("Priradiť náhradu", "Assign replacement")}
                      selected={selectedZone === zoneId}
                      onClick={() => {
                        setSelectedZone(zoneId);
                        setScreen("map");
                      }}
                      names={zoneMembers(zoneId).map((member) => member.name)}
                      empty={Boolean(needsReplacement && dropout?.zoneId === zoneId)}
                      onReplace={() =>
                        dropout && openRoleSelection(dropout.zoneId, dropout.member.profession)
                      }
                    />
                  ))}
                  <span className="map-key">
                    <i /> {tx("Operačné zóny", "Operational zones")}
                  </span>
                </div>
              </aside>
            )}
          </div>
        )}
        {toast && (
          <div className="toast" role="status">
            <Icon name="check" size={18} />
            <span>
              {toast.type === "full"
                ? tx("Zóna je plne obsadená", "The zone is fully occupied")
                : language === "sk"
                  ? `Priradenie do Zóny ${toast.zoneId}: ${toast.volunteerName}`
                  : `Assigned to Zone ${toast.zoneId}: ${toast.volunteerName}`}
            </span>
          </div>
        )}
        {settingsOpen && (
          <div
            className="settings-overlay"
            role="presentation"
            onClick={() => setSettingsOpen(false)}
          >
            <Card
              className="settings-sheet"
              role="dialog"
              aria-modal="true"
              aria-label={tx("Nastavenia", "Settings")}
              onClick={(event) => event.stopPropagation()}
            >
              <div className="settings-heading">
                <div>
                  <strong>{tx("Nastavenia", "Settings")}</strong>
                  <p>{tx("Jazyk rozhrania", "Interface language")}</p>
                </div>
                <Button
                  variant="icon"
                  aria-label="Zavrieť nastavenia"
                  onClick={() => setSettingsOpen(false)}
                >
                  <Icon name="close" size={18} />
                </Button>
              </div>
              <div className="language-switch" aria-label={tx("Jazyk", "Language")}>
                <Button
                  variant={language === "sk" ? "primary" : "secondary"}
                  onClick={() => setLanguage("sk")}
                >
                  Slovenčina
                </Button>
                <Button
                  variant={language === "en" ? "primary" : "secondary"}
                  onClick={() => setLanguage("en")}
                >
                  English
                </Button>
              </div>
            </Card>
          </div>
        )}
        {screen !== "filter" && screen !== "zoneChoice" && (
          <nav className="bottom-nav" aria-label="Hlavná navigácia">
            <div className="app-logo sidebar-logo" role="img" aria-label="spolu">
              <span className="app-logo-mark">
                <Icon name="heart" size={16} />
              </span>
              <span className="app-logo-text">spolu.</span>
            </div>
            <Button
              variant="ghost"
              className={screen === "list" ? "nav-active" : ""}
              aria-label="Dobrovoľníci"
              aria-current={screen === "list" ? "page" : undefined}
              onClick={() => setScreen("list")}
            >
              <Icon name="users" size={22} />
              <span>{tx("Dobrovoľníci", "Volunteers")}</span>
            </Button>
            <Button
              variant="ghost"
              className={screen === "map" || screen === "replacement" ? "nav-active" : ""}
              aria-label="Mapa"
              aria-current={screen === "map" || screen === "replacement" ? "page" : undefined}
              onClick={() => setScreen("map")}
            >
              <span className="nav-map-icon">
                <Icon name="map" size={22} />
                {needsReplacement && <i />}
              </span>
              <span>{tx("Mapa", "Map")}</span>
            </Button>
          </nav>
        )}
      </main>
    </div>
  );
}

function Zone({
  id,
  count,
  names,
  selected,
  empty,
  onClick,
  onReplace,
  label,
  replaceLabel,
}: {
  id: string;
  count: string;
  names: string[];
  selected: boolean;
  empty?: boolean;
  onClick: () => void;
  onReplace?: () => void;
  label: string;
  replaceLabel: string;
}) {
  return (
    <div className={`map-zone zone-${id} ${selected ? "zone-selected" : ""}`}>
      <Button
        variant="ghost"
        className="zone-title"
        onClick={onClick}
        aria-label={`Zóna ${id}: obsadenosť ${count}`}
        aria-pressed={selected}
      >
        <span>
          <i /> {label} {id}
        </span>
        <strong>{count}</strong>
      </Button>
      <div className="zone-avatars">
        {names.map((n, i) => (
          <Avatar key={n} name={n} small tone={["sage", "sand", "blue"][i]} />
        ))}
        {empty && (
          <Button
            variant="ghost"
            className="empty-slot"
            onClick={onReplace}
            aria-label={`Priradiť náhradu v zóne ${id}`}
          >
            <Icon name="plus" size={14} />
          </Button>
        )}
      </div>
    </div>
  );
}
