const SLOTS = ["div1", "div2", "div3", "div4"];
const [removeBtn, addBtn] = document.querySelectorAll(".demo-actions button");
const statsEl = document.getElementById("demo-stats");
const versionEl = document.getElementById("demo-version");

function freeSlot() {
  return SLOTS.find((id) => !compMap.has(document.getElementById(id)));
}

/** total listeners across the exported `registry` */
function registeredListeners() {
  return Object.values(EventListener.registry).reduce(
    (total, targets) =>
      total + [...targets.values()].reduce((n, listeners) => n + listeners.size, 0),
    0,
  );
}

function updateStats() {
  const instances = compMap.size;
  statsEl.textContent =
    `${instances} instance${instances === 1 ? "" : "s"} · ` +
    `${registeredListeners()} registered listeners`;
  versionEl.textContent = `v${EventListener.version}`;
  removeBtn.disabled = instances === 0;
  addBtn.disabled = !freeSlot();
}

function addInstance() {
  const slot = freeSlot();
  if (slot) new DemoComponent(document.getElementById(slot));
  updateStats();
}

function removeInstance() {
  const [oldest] = compMap.values();
  if (oldest) oldest.dispose();
  updateStats();
}

EventListener.on(removeBtn, "click", removeInstance);
EventListener.on(addBtn, "click", addInstance);

function initDemo() {
  SLOTS.forEach((id) => new DemoComponent(document.getElementById(id)));
  updateStats();
}

if (document.body) initDemo();
else EventListener.on(document, "DOMContentLoaded", initDemo, { once: true });
