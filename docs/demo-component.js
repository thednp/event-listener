const compMap = new Map();

const EVENT_ROWS = ["click", "resize", "scroll"];

class DemoComponent {
  constructor(target) {
    this.element = target;
    this.id = target.getAttribute("id");
    this.counts = { click: 0, resize: 0, scroll: 0 };

    this.handleResize = this.handleResize.bind(this);
    this.handleClick = this.handleClick.bind(this);
    this.handleScroll = this.handleScroll.bind(this);

    this.render();
    this._addListeners();
    compMap.set(this.element, this);
  }

  render() {
    this.element.innerHTML =
      `<h2>#${this.id}</h2>` +
      EVENT_ROWS.map(
        (type) =>
          `<div class="demo-row"><span class="k">${type} ×0</span>` +
          `<span class="v" data-ev="${type}">—</span></div>`,
      ).join("");
  }

  update(type, text) {
    this.counts[type] += 1;
    const value = this.element.querySelector(`[data-ev="${type}"]`);
    if (value) {
      value.closest(".demo-row").querySelector(".k").textContent = `${type} ×${this.counts[type]}`;
      value.textContent = text;
    }
  }

  handleResize({ type }) {
    this.update(type, `${window.innerWidth}px wide`);
  }

  /** the click listener is registered with `once: true`, so it fires once */
  handleClick(e) {
    const { target, type, pageX, pageY } = e;
    if (target && target.closest("button") !== null) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
    this.update(type, `${pageX}, ${pageY} (once)`);
  }

  handleScroll({ type }) {
    this.update(type, `scrollY ${window.scrollY}`);
  }

  _addListeners() {
    EventListener.on(document, "click", this.handleClick, { once: true });
    EventListener.on(window, "resize", this.handleResize, { passive: true });
    EventListener.on(window, "scroll", this.handleScroll, { passive: true });
  }

  _removeListeners() {
    EventListener.off(document, "click", this.handleClick);
    EventListener.off(window, "resize", this.handleResize);
    EventListener.off(window, "scroll", this.handleScroll);
  }

  dispose() {
    this._removeListeners();
    compMap.delete(this.element);
  }
}
