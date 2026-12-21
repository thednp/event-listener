import * as Listener from "../../src/index.ts";

export default class Sample {
  public element: HTMLElement;
  public count: number;
  /** click handler, bound to the instance */
  sayHi = () => {
    this.count += 1;
    this.element.innerHTML = `<strong>Hello World!${" We have " + this.getCount() + " visitors"}</strong>`;
  };
  constructor(target: HTMLElement) {
    this.element = target;
    this.count = 0;

    // class bind
    this.getCount = this.getCount.bind(this);

    Listener.on(this.element, "click", this.sayHi);
  }
  getCount() {
    return this.count;
  }
}
