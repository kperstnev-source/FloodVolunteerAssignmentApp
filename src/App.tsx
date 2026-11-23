import { useEffect, useState } from "react";
import { Button, Card, Heading, Icon, Range, type IconName } from "./ui";

type Profession = "Lekár" | "Hasič" | "Zdravotník" | "Vodič";
type Volunteer = {
  id: number;
  name: string;
  profession: Profession;
  distance: number;
  tone: string;
};
const volunteers: Volunteer[] = [
  { id: 1, name: "Martin Kováč", profession: "Lekár", distance: 1.2, tone: "sage" },
  { id: 2, name: "Ján Novák", profession: "Hasič", distance: 0.8, tone: "sand" },
  { id: 3, name: "Katarína Horváthová", profession: "Zdravotník", distance: 0.6, tone: "lavender" },
  { id: 4, name: "Peter Sabo", profession: "Lekár", distance: 1.5, tone: "blue" },
  { id: 5, name: "Zuzana Vargová", profession: "Lekár", distance: 1.8, tone: "rose" },
  { id: 6, name: "Lukáš Tóth", profession: "Vodič", distance: 2.4, tone: "sand" },
  { id: 7, name: "Michaela Šimková", profession: "Zdravotník", distance: 3.1, tone: "sage" },
  { id: 8, name: "Tomáš Baláž", profession: "Hasič", distance: 4.2, tone: "lavender" },
  { id: 9, name: "Ivan Petrov", profession: "Lekár", distance: 1.7, tone: "rose" },
];
const professions: Record<Profession, IconName> = {
  Lekár: "cross",
  Hasič: "fire",
  Zdravotník: "heart",
  Vodič: "car",
};
const initialZoneB = ["Zuzana Vargová", "Michaela Šimková"];
const initialZoneC = ["Tomáš Baláž"];
const km = (n: number) => `${n.toLocaleString("sk-SK")} km`;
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
  const [screen, setScreen] = useState<"list" | "filter" | "map" | "replacement">("list");
  const [profession, setProfession] = useState<Profession | null>(null);
  const [distance, setDistance] = useState(5);
  const [draftProfession, setDraftProfession] = useState<Profession | null>(null);
  const [draftDistance, setDraftDistance] = useState(5);
  const [assigned, setAssigned] = useState<Volunteer | null>(null);
  const [dropout, setDropout] = useState(false);
  const [dropoutOccurred, setDropoutOccurred] = useState(false);
  const [replacement, setReplacement] = useState<Volunteer | null>(null);
  const [toast, setToast] = useState("");
  const [selectedZone, setSelectedZone] = useState("A");
  const [zoom, setZoom] = useState(1);
  const filtered = profession !== null || distance < 5;
  const listedVolunteers = volunteers.filter(
    (v) => ![5, 7, 8].includes(v.id) && (v.id !== 9 || dropout),
  );
  const isAssigned = (v: Volunteer) => v.id === assigned?.id || v.id === replacement?.id;
  const isUnavailable = (v: Volunteer) => v.id === 9 && dropout;
  const free = listedVolunteers.filter((v) => !isAssigned(v) && !isUnavailable(v));
  const visible =
    screen === "replacement"
      ? free
          .filter((v) => v.profession === "Lekár" && v.distance <= 2)
          .sort((a, b) =>
            a.name === "Peter Sabo" ? -1 : b.name === "Peter Sabo" ? 1 : a.distance - b.distance,
          )
      : listedVolunteers.filter(
          (v) => (!profession || v.profession === profession) && v.distance <= distance,
        );
  const countA = 2 + (assigned ? 1 : 0) - (dropout ? 1 : 0) + (replacement ? 1 : 0);

  useEffect(() => {
    if (!assigned || dropoutOccurred) return;
    const timer = setTimeout(() => {
      setDropout(true);
      setDropoutOccurred(true);
      setToast("");
    }, 5000);
    return () => clearTimeout(timer);
  }, [assigned, dropoutOccurred]);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 3500);
    return () => clearTimeout(timer);
  }, [toast]);
  const openFilter = () => {
    setDraftProfession(profession);
    setDraftDistance(distance);
    setScreen("filter");
  };
  const assign = (v: Volunteer) => {
    if (countA >= 3) {
      setToast("Zóna A je plne obsadená");
      return;
    }
    if (screen === "replacement" || (dropout && !replacement)) {
      setReplacement(v);
      setToast(`Priradenie do Zóny A: ${v.name}`);
    } else {
      setAssigned(v);
      setToast(`Priradenie do Zóny A: ${v.name}`);
    }
    setSelectedZone("A");
    setScreen("map");
  };
  const needsReplacement = dropout && !replacement;
  const reset = () => {
    setScreen("list");
    setProfession(null);
    setDistance(5);
    setAssigned(null);
    setDropout(false);
    setDropoutOccurred(false);
    setReplacement(null);
    setToast("");
    setSelectedZone("A");
  };

  return (
    <div className="prototype-stage">
      <div className="stage-brand">
        <span className="brand-mark">
          <Icon name="wave" size={19} />
        </span>
        <span>
          spolu<span className="brand-period">.</span>
        </span>
        <span className="stage-divider" />
        <span className="stage-caption">Pomoc má svoje miesto.</span>
      </div>
      <main className="mobile-app">
        <div className="incident-bar">
          <span>
            <Icon name="wave" size={15} /> Povodeň · Bratislava
          </span>
          <span className="live">
            <i /> Naživo
          </span>
        </div>
        <header className="app-header">
          <div className="title-row">
            {(screen === "filter" || screen === "replacement") && (
              <Button
                variant="icon"
                aria-label="Späť"
                onClick={() => setScreen(screen === "filter" ? "list" : "map")}
              >
                <Icon name="arrow" />
              </Button>
            )}
            <Heading>
              {screen === "filter"
                ? "Filter"
                : screen === "map"
                  ? "Mapa"
                  : screen === "replacement"
                    ? "Výber náhrady"
                    : "Dobrovoľníci"}
            </Heading>
            {(screen === "list" || screen === "map") && (
              <Button variant="icon" aria-label="Nastavenia – mimo rozsahu prototypu">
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
                Zrušiť filtre
              </Button>
            )}
          </div>
          <div className="header-description">
            {screen === "filter"
              ? "Nájdite správnych ľudí na správnom mieste."
              : screen === "map"
                ? "Aktuálny prehľad tímov v teréne."
                : screen === "replacement"
                  ? "Voľní lekári do 2 km od Zóny A."
                  : "Ľudia pripravení pomôcť vo vašom okolí."}
          </div>
        </header>

        {screen === "filter" ? (
          <>
            <div className="filter-body">
              <div className="field-label">
                Profesia <span>Vyberte jednu možnosť</span>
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
                    {p}
                    {draftProfession === p && <Icon name="check" size={16} />}
                  </Button>
                ))}
              </div>
              <div className="distance-heading">
                <span className="field-label">Maximálna vzdialenosť</span>
                <span className="distance-value">do {km(draftDistance)}</span>
              </div>
              <Range
                aria-label="Maximálna vzdialenosť v kilometroch"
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
                    dostupní dobrovoľníci
                  </strong>
                  <p>Zobrazíme iba voľných dobrovoľníkov, ktorí spĺňajú vaše kritériá.</p>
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
                Použiť <Icon name="check" size={18} />
              </Button>
            </div>
          </>
        ) : screen === "map" ? (
          <>
            {needsReplacement && (
              <div className="dropout-banner" role="alert">
                <span className="alert-icon">
                  <Icon name="bell" />
                </span>
                <div>
                  <strong>Ivan Petrov sa odhlásil</strong>
                  <p>V Zóne A chýba jeden dobrovoľník.</p>
                  <Button variant="secondary" onClick={() => setScreen("replacement")}>
                    Priradiť náhradu <Icon name="chevron" size={15} />
                  </Button>
                </div>
              </div>
            )}
            <div className={`map-area ${needsReplacement ? "map-area--alert" : ""}`}>
              <div className={`map-drawing zoom-${zoom}`}>
                <svg
                  className="street-map"
                  viewBox="0 0 390 450"
                  preserveAspectRatio="xMidYMid slice"
                  aria-label="Schematická mapa zón v Bratislave"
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
                  <g fill="#90958c" fontFamily="Inter, sans-serif" fontSize="9">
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
                    <text x="300" y="406" fill="#7197a1" fontSize="12">
                      Dunaj
                    </text>
                  </g>
                </svg>
                <Zone
                  id="A"
                  count={`${countA}/3`}
                  selected={selectedZone === "A"}
                  onClick={() => setSelectedZone("A")}
                  names={[
                    "Eva Malá",
                    ...(!dropout ? ["Ivan Petrov"] : []),
                    ...(assigned ? [assigned.name] : []),
                    ...(replacement ? [replacement.name] : []),
                  ]}
                  empty={needsReplacement}
                  onReplace={() => setScreen("replacement")}
                />
                <Zone
                  id="B"
                  count="2/3"
                  selected={selectedZone === "B"}
                  onClick={() => setSelectedZone("B")}
                  names={initialZoneB}
                />
                <Zone
                  id="C"
                  count="1/2"
                  selected={selectedZone === "C"}
                  onClick={() => setSelectedZone("C")}
                  names={initialZoneC}
                />
              </div>
              <span className="map-key">
                <i /> Operačné zóny
              </span>
              <div className="map-controls">
                <Button variant="icon" aria-label="Priblížiť mapu" onClick={() => setZoom(2)}>
                  <Icon name="plus" size={18} />
                </Button>
                <Button variant="icon" aria-label="Vycentrovať mapu" onClick={() => setZoom(1)}>
                  <Icon name="locate" size={18} />
                </Button>
              </div>
            </div>
            <div className="zone-detail">
              <div className="zone-detail-heading">
                <span className="zone-letter">{selectedZone}</span>
                <div>
                  <strong>Zóna {selectedZone}</strong>
                  <p>
                    {selectedZone === "A"
                      ? "Zdravotná pomoc · Staré Mesto"
                      : selectedZone === "B"
                        ? "Evakuácia · Centrum"
                        : "Zásobovanie · Nábrežie"}
                  </p>
                </div>
                <span
                  className={`occupancy ${selectedZone === "A" && countA === 3 ? "complete" : ""}`}
                >
                  {selectedZone === "A" ? `${countA}/3` : selectedZone === "B" ? "2/3" : "1/2"}
                </span>
              </div>
              <div className="detail-divider" />
              <div className="team-heading">
                <span>PRIRADENÝ TÍM</span>
                <span>
                  {selectedZone === "A" && countA === 3 ? "Plne obsadená" : "Voľné miesto"}
                </span>
              </div>
              <div className="team-avatars">
                {(selectedZone === "A"
                  ? [
                      "Eva Malá",
                      ...(!dropout ? ["Ivan Petrov"] : []),
                      ...(assigned ? [assigned.name] : []),
                      ...(replacement ? [replacement.name] : []),
                    ]
                  : selectedZone === "B"
                    ? initialZoneB
                    : initialZoneC
                ).map((name, i) => (
                  <div className="team-person" key={name}>
                    <Avatar name={name} tone={["sage", "sand", "blue"][i]} />
                    <span>{name.split(" ")[0]}</span>
                  </div>
                ))}
                {selectedZone === "A" && needsReplacement && (
                  <Button
                    variant="ghost"
                    className="empty-person"
                    onClick={() => setScreen("replacement")}
                    aria-label="Priradiť náhradu do Zóny A"
                  >
                    <span>
                      <Icon name="plus" />
                    </span>
                    Náhrada
                  </Button>
                )}
              </div>
            </div>
          </>
        ) : (
          <>
            {screen === "replacement" ? (
              <div className="replacement-context">
                <span className="zone-letter">A</span>
                <div>
                  <strong>
                    Zóna A <span>2/3</span>
                  </strong>
                  <p>Hľadáme náhradu za Ivana Petrova</p>
                </div>
                <span className="tag">Lekár</span>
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
                  Všetci <span>{free.length}</span>
                </Button>
                <Button
                  variant="secondary"
                  className={`list-chip ${distance === 2 && !profession ? "selected" : ""}`}
                  onClick={() => {
                    setDistance(2);
                    setProfession(null);
                  }}
                >
                  <Icon name="pin" size={14} /> Do 2 km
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
                  {profession || "Všetky profesie"} · do {km(distance)}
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
                  {screen === "replacement" ? "VHODNÍ DOBROVOĽNÍCI" : "DOSTUPNÍ DOBROVOĽNÍCI"}
                </span>
                <span>
                  {visible.length}{" "}
                  {visible.length === 1 ? "osoba" : visible.length < 5 ? "osoby" : "osôb"}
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
                          {v.profession}
                        </span>
                      </div>
                      <span className="status-tag">
                        <i />
                        {isUnavailable(v) ? "Nedostupný" : isAssigned(v) ? "Priradený" : "Voľný"}
                      </span>
                    </div>
                    <div className="volunteer-bottom">
                      <span className="distance">
                        <Icon name="pin" size={14} />
                        {km(v.distance)}
                        <span className="distance-note">od vás</span>
                      </span>
                      {screen === "replacement" && i === 0 && (
                        <span className="recommended">Odporúčané</span>
                      )}
                      {!isUnavailable(v) && (
                        <Button
                          className={`assign-button ${v.id === 6 ? "assign-button--lukas" : ""}`}
                          onClick={() => assign(v)}
                          disabled={isAssigned(v)}
                        >
                          {isAssigned(v) ? (
                            "Priradený"
                          ) : (
                            <>
                              Priradiť <Icon name="plus" size={14} />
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
                  <strong>Nenašli sa žiadni dobrovoľníci</strong>
                  <p>Skúste zväčšiť vzdialenosť alebo zmeniť profesiu.</p>
                  <Button variant="secondary" onClick={openFilter}>
                    Upraviť filter
                  </Button>
                </Card>
              )}
              <div className="list-end">
                <span className="live-dot" /> Údaje sa priebežne aktualizujú
              </div>
            </div>
          </>
        )}
        {toast && (
          <div className="toast" role="status">
            <Icon name="check" size={18} />
            <span>{toast}</span>
          </div>
        )}
        {screen !== "filter" && (
          <nav className="bottom-nav" aria-label="Hlavná navigácia">
            <Button
              variant="ghost"
              className={screen === "list" ? "nav-active" : ""}
              onClick={() => setScreen("list")}
            >
              <Icon name="users" size={22} />
              <span>Dobrovoľníci</span>
            </Button>
            <Button
              variant="ghost"
              className={screen === "map" || screen === "replacement" ? "nav-active" : ""}
              onClick={() => setScreen("map")}
            >
              <span className="nav-map-icon">
                <Icon name="map" size={22} />
                {needsReplacement && <i />}
              </span>
              <span>Mapa</span>
            </Button>
          </nav>
        )}
      </main>
      <div className="stage-footer">
        <span>KOORDINÁTORSKÉ ROZHRANIE</span>
        <Button variant="ghost" onClick={reset}>
          <Icon name="locate" size={13} /> Reštartovať prototyp
        </Button>
      </div>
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
}: {
  id: string;
  count: string;
  names: string[];
  selected: boolean;
  empty?: boolean;
  onClick: () => void;
  onReplace?: () => void;
}) {
  return (
    <div className={`map-zone zone-${id} ${selected ? "zone-selected" : ""}`}>
      <Button variant="ghost" className="zone-title" onClick={onClick}>
        <span>
          <i /> Zóna {id}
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
            aria-label="Priradiť náhradu"
          >
            <Icon name="plus" size={14} />
          </Button>
        )}
      </div>
    </div>
  );
}
